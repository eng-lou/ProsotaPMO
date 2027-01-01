from __future__ import annotations

import hashlib
import logging
import uuid

from fastapi import HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.orm import defer
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.model3d_file import Model3DFile
from app.models.project import Project
from app.models.user import User
from app.schemas.model3d_file import Model3DFileResponse, Model3DKind, PresignedUpload, UnloadedElementInfo, UpAxis
from app.services import object_storage

STORAGE_PREFIX = "model3d"
logger = logging.getLogger(__name__)


def model_content_version(row: Model3DFile) -> str:
    # Unloading elements changes updated_at, but only a new object changes the bytes.
    return hashlib.sha256(row.storage_filename.encode()).hexdigest()[:24]


async def _owned_file(db: AsyncSession, file_id: uuid.UUID, user: User, *, lock: bool = False) -> Model3DFile:
    query = select(Model3DFile).join(Project).where(
        Model3DFile.id == file_id, Project.org_id == user.org_id, Project.created_by == user.id,
    ).options(defer(Model3DFile.ifc_revisions))
    if lock:
        query = query.with_for_update(of=Model3DFile)
    row = await db.scalar(query)
    if row is None:
        raise HTTPException(status_code=404, detail="Model file not found")
    return row


async def _remove_retired_objects(file_id: uuid.UUID, storage_key: str) -> None:
    # A failed cleanup must not turn a committed replacement into an apparent
    # failed upload. Attempt both objects and log the row ID for reconciliation.
    from app.services.ifc_conversion import converted_key
    for key in (storage_key, converted_key(file_id)):
        try:
            await run_in_threadpool(object_storage.delete_object, key)
        except Exception:
            logger.warning("Storage cleanup failed for retired model %s", file_id, exc_info=True)



async def list_files(db: AsyncSession, project_id: uuid.UUID) -> list[Model3DFileResponse]:
    rows = (await db.execute(
        select(Model3DFile).options(defer(Model3DFile.ifc_revisions))
        .where(Model3DFile.project_id == project_id).order_by(Model3DFile.created_at, Model3DFile.id)
    )).scalars().all()
    result = []
    for row in rows:
        item = Model3DFileResponse.model_validate(row)
        item.content_version = model_content_version(row)
        result.append(item)
    return result


# Step 1 of the direct-to-R2 upload (2026-08-23) — see object_storage.py's
# own header. presigned_put_url is pure local HMAC signing, no network call,
# so this stays a plain sync function unlike everything below that actually
# talks to R2.
def presign_upload(name: str, content_type: str) -> PresignedUpload:
    storage_key = object_storage.generate_storage_key(STORAGE_PREFIX, name)
    upload_url = object_storage.presigned_put_url(storage_key, content_type)
    return PresignedUpload(storage_key=storage_key, upload_url=upload_url)


# Step 2 — the browser has already PUT the file's own bytes straight to R2
# by the time this runs; this only ever handles metadata (2026-08-23,
# replacing the old direct multipart-upload version this file had before
# Vercel's 4.5MB Function body cap made that impossible in production).
# size_bytes is read back from R2 itself (head_object_size), not trusted
# from the client, so a stale/lied-about value can't corrupt it.
async def create_file(
    db: AsyncSession, project_id: uuid.UUID, name: str, kind: Model3DKind, source_up_axis: UpAxis,
    storage_key: str, keep_raw_animation: bool = False,
) -> Model3DFileResponse:
    try:
        size = await run_in_threadpool(object_storage.head_object_size, storage_key)
    except Exception:
        raise HTTPException(
            status_code=400, detail="Uploaded file not found in storage — the upload may have failed or expired",
        ) from None

    if size <= 0:
        raise HTTPException(status_code=400, detail="The uploaded model is empty")

    # Serialize registrations, including simultaneous first imports of the
    # same name. Hold the project lock only for the metadata transaction.
    if await db.scalar(select(Project.id).where(Project.id == project_id).with_for_update()) is None:
        raise HTTPException(status_code=404, detail="Project not found")
    existing = (await db.execute(
        select(Model3DFile).options(defer(Model3DFile.ifc_revisions)).where(
            Model3DFile.project_id == project_id, Model3DFile.name == name, Model3DFile.kind == kind,
        ).with_for_update()
    )).scalar_one_or_none()
    retired = None
    if existing is not None:
        if existing.storage_filename == storage_key:
            # A retried registration must preserve the file ID and its dependants.
            return Model3DFileResponse.model_validate(existing)
        retired = existing.id, existing.storage_filename
        await db.delete(existing)
        await db.flush()

    row = Model3DFile(
        project_id=project_id, name=name, kind=kind, source_up_axis=source_up_axis,
        storage_filename=storage_key, size_bytes=size, keep_raw_animation=keep_raw_animation,
    )
    db.add(row)
    await db.flush()
    response = Model3DFileResponse.model_validate(row)
    await db.commit()
    if retired:
        await _remove_retired_objects(*retired)
    return response


# Redirects to a presigned R2 GET url (2026-08-23) — a large model's bytes
# streaming back through this backend's own Function would hit Vercel's
# matching response-body cap, same reasoning as the upload side. The
# frontend's own axios GET (responseType: 'blob') follows a 307
# transparently, so this needed no frontend change.
async def get_download(db: AsyncSession, file_id: uuid.UUID, user: User) -> RedirectResponse:
    row = await _owned_file(db, file_id, user)
    url = await run_in_threadpool(object_storage.presigned_get_url, row.storage_filename)
    return RedirectResponse(url)


async def delete_file(db: AsyncSession, file_id: uuid.UUID, user: User) -> None:
    row = await _owned_file(db, file_id, user, lock=True)
    storage_key = row.storage_filename
    await db.delete(row)
    await db.commit()
    await _remove_retired_objects(file_id, storage_key)


# "Unload Selected"/"Reload IFC" (2026-07-26, per Maro) — full replacement,
# not an append/remove-by-guid endpoint: the frontend always resolves the
# complete authoritative set (whichever elements are currently gone from the
# loaded scene) before calling this, the same "send the whole current state"
# convention CameraView.viewport_state already uses, so there's no risk of
# this drifting from what's actually unloaded client-side.
async def update_unloaded_elements(
    db: AsyncSession, file_id: uuid.UUID, unloaded_elements: list[UnloadedElementInfo], user: User,
) -> Model3DFileResponse:
    row = await _owned_file(db, file_id, user, lock=True)
    row.unloaded_elements = [e.model_dump() for e in unloaded_elements]
    await db.commit()
    await db.refresh(row)
    return Model3DFileResponse.model_validate(row)
