from __future__ import annotations

import uuid
from dataclasses import dataclass, field
from datetime import date, datetime, time
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.activity import Activity
from app.models.activity_relationship import ActivityRelationship
from app.models.calendar import Calendar, CalendarBreak, CalendarException
from app.models.cost_element import CostElement
from app.models.project import Project
from app.models.resource import Resource
from app.models.resource_assignment import ResourceAssignment
from app.models.schedule_baseline import ScheduleBaseline, ScheduleBaselineActivity, ScheduleBaselineRelationship
from app.models.schedule_period import SchedulePeriod
from app.models.user_defined_field import UserDefinedFieldDefinition, UserDefinedFieldValue
from app.schemas.activity import ActivityStatus, is_milestone_type
from app.schemas.schedule_variant import ScheduleVariantCreate
from app.services import calendar as calendar_service
from app.services import cost_sync, schedule_baseline, schedule_variant, scheduling_cpm
from app.services.activity import (
    _activity_role,
    _apply_computed_fields,
    _apply_status_change,
    _derive_activity_status,
    _next_role_codes_batch,
    _recompute_hierarchy,
)
from app.services.p6_excel_progress import ParsedProgressRow
from app.services.p6_import_parse import ParsedActivity, ParsedP6Schedule, ParsedRelationship, ParsedResource, ParsedWbs
from app.services.scheduling_cpm import _find_cycle

_P6_ACTIVITY_ID_UDF_NAME = "P6 Activity ID"
_P6_ACTUAL_COST_UDF_NAME = "P6 Actual Cost"
# 2026-09-07, per Maro: "if it had a project id if previously imported from
# P6 store it as a udf on the parent (project)... so when i export back to
# P6 it uses that as its project id as normal" — same "no dedicated column,
# capture as a UDF on the project-root Activity" precedent as
# _P6_ACTIVITY_ID_UDF_NAME above, read back by p6_export.py on a later
# re-export instead of it having to re-derive a fresh acronym.
_P6_PROJECT_ID_UDF_NAME = "P6 Project ID"


def _collapse_repeated_messages(messages: list[str]) -> list[str]:
    """Several `skipped` messages below are generic (no per-occurrence
    detail like a name) and a genuinely messy real P6 export can repeat the
    exact same one dozens of times (e.g. a whole batch of byte-identical
    duplicate resource assignments) — showing that as N identical lines in
    the import summary is pure noise, not N distinct things to review.
    Collapses consecutive-or-not repeats into one line with a "(x N)"
    count, preserving each distinct message's first-seen order."""
    counts: dict[str, int] = {}
    order: list[str] = []
    for m in messages:
        if m not in counts:
            order.append(m)
        counts[m] = counts.get(m, 0) + 1
    return [m if counts[m] == 1 else f"{m} (x{counts[m]})" for m in order]


@dataclass
class P6ImportSummary:
    schedule_variant_id: uuid.UUID
    schedule_period_id: uuid.UUID
    variant_name: str
    calendar_count: int = 0
    resource_count: int = 0
    activity_count: int = 0
    relationship_count: int = 0
    assignment_count: int = 0
    udf_value_count: int = 0
    baseline_count: int = 0
    # Human-readable notes on anything skipped or approximated — combines
    # p6_import_parse.py's own parse-time notes with anything this layer
    # itself couldn't resolve (a relationship that would have created a
    # cycle, an assignment referencing an activity/resource that never
    # resolved, ...). Never silently dropped — same transparency pattern
    # schedule_variant.py's own promote_variant already established with
    # its unmatched_codes.
    skipped: list[str] = field(default_factory=list)


def _net_hours_per_day(day_start: time, day_end: time, breaks: list[tuple[time, time]]) -> Decimal:
    start_minutes = day_start.hour * 60 + day_start.minute
    end_minutes = day_end.hour * 60 + day_end.minute
    break_minutes = sum((b_end.hour * 60 + b_end.minute) - (b_start.hour * 60 + b_start.minute) for b_start, b_end in breaks)
    return Decimal(max(0, end_minutes - start_minutes - break_minutes)) / Decimal(60)


_P6_DAY_TO_WORKS_FIELD = {
    1: "works_sunday", 2: "works_monday", 3: "works_tuesday", 4: "works_wednesday",
    5: "works_thursday", 6: "works_friday", 7: "works_saturday",
}


def _cycle_closing_pairs(
    edges: list[tuple[uuid.UUID, uuid.UUID]],
) -> set[tuple[uuid.UUID, uuid.UUID]]:
    """Preserve P6 file order when skipping relationships that close a loop."""
    # Valid exports need one graph check. Rebuilding the entire graph for
    # every incoming link made the normal import path quadratic.
    if not _find_cycle(edges, {node for edge in edges for node in edge}):
        return set()

    # For a cyclic export, accept links in source order. A new link is
    # unsafe exactly when its successor already reaches its predecessor.
    # A rejected pair can never become valid as accepted links accumulate.
    # Different relationship types still get their own database rows.
    accepted: dict[uuid.UUID, list[uuid.UUID]] = {}
    targets: set[uuid.UUID] = set()
    rejected: set[tuple[uuid.UUID, uuid.UUID]] = set()
    for pred, succ in dict.fromkeys(edges):
        if pred == succ:
            rejected.add((pred, succ))
            continue
        pending = [succ] if pred in targets and succ in accepted else []
        seen: set[uuid.UUID] = set()
        while pending:
            node = pending.pop()
            if node == pred:
                rejected.add((pred, succ))
                break
            if node not in seen:
                seen.add(node)
                pending.extend(accepted.get(node, ()))
        else:
            accepted.setdefault(pred, []).append(succ)
            targets.add(succ)
    return rejected


async def import_pmxml(db: AsyncSession, project_id: uuid.UUID, parsed: ParsedP6Schedule) -> P6ImportSummary:
    project = await db.get(Project, project_id)
    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")

    skipped = list(parsed.skipped)

    # A brand new, non-master Schedule Variant — never touches the
    # project's existing master or any other variant (2026-07-16, per
    # Maro's own plan sign-off: import must be reviewable/discardable, not
    # a silent merge). create_variant already seeds one fresh live
    # SchedulePeriod for it (app/services/schedule_variant.py) — no need to
    # construct that separately.
    variant_name = f"Imported: {parsed.project_name}"[:200]
    variant = await schedule_variant.create_variant(
        db, ScheduleVariantCreate(project_id=project_id, name=variant_name, variant_type="P6 Import")
    )
    period_result = await db.execute(
        select(SchedulePeriod).where(SchedulePeriod.schedule_variant_id == variant.id, SchedulePeriod.freeze_status == "live")
    )
    period = period_result.scalar_one()
    # Anchor CPM to the P6 file's own DataDate, not "today" — a freshly
    # created SchedulePeriod's start_date is null, and
    # scheduling_cpm.data_date_for_period falls back to date.today() for
    # that case, which is exactly why re-scheduling a real 2011-dated P6
    # export against a 2026 "now" produced wildly wrong dates (2026-09-03,
    # per Maro: "the dates are very off").
    if parsed.data_date is not None:
        period.start_date = parsed.data_date
        period.start_time = parsed.data_time

    # --- Calendars: reuse only identical native patterns, never name alone ---
    existing_calendars_result = await db.execute(select(Calendar).where(Calendar.project_id == project_id))
    existing_calendars = list(existing_calendars_result.scalars().all())
    existing_calendar_by_name = {c.name: c for c in existing_calendars}
    existing_breaks = (await db.execute(select(CalendarBreak).where(CalendarBreak.calendar_id.in_([c.id for c in existing_calendars])))).scalars().all()
    existing_exceptions = (await db.execute(select(CalendarException).where(CalendarException.calendar_id.in_([c.id for c in existing_calendars])))).scalars().all()
    def calendar_matches(c, pc):
        return (c.name == pc.name and not c.whole_day_scheduling and
            c.day_start_time == pc.day_start and c.day_end_time == pc.day_end and
            all(getattr(c, _P6_DAY_TO_WORKS_FIELD[d]) == working for d, working in pc.works.items()) and
            sorted((b.start_time, b.end_time) for b in existing_breaks if b.calendar_id == c.id) == sorted(pc.breaks) and
            sorted((e.start_date, e.end_date, e.is_working, str(e.start_time), str(e.end_time)) for e in existing_exceptions if e.calendar_id == c.id) ==
            sorted((e.start_date, e.end_date, e.is_working, str(e.start_time), str(e.end_time)) for e in pc.exceptions))
    calendar_real_id_by_object_id: dict[str, uuid.UUID] = {}
    default_hours_per_day = Decimal(8)  # overwritten below once at least one calendar resolves
    # scheduling_cpm._CalendarLookup.resolve_calendar_id 422s outright for any
    # activity whose own calendar_id is None once the project has no
    # is_project_default calendar at all — a real gap found importing into a
    # brand-new project with zero calendars of its own (2026-07-16). Deferred
    # to a single fallback after the loop (not just "first one created")
    # because a matched *existing* calendar may already be the project's
    # default, in which case nothing new should be flagged at all.
    existing_default_exists = any(c.is_project_default for c in existing_calendar_by_name.values())
    default_calendar_assigned = existing_default_exists
    first_created_calendar: Calendar | None = None
    # The file's own explicit default (ActivityDefaultCalendarObjectId,
    # parse_pmxml's own header explains why per-<Calendar> IsDefault can't
    # be trusted) is authoritative and OVERRIDES whatever the project's
    # calendar default already was — including a lazy-seeded placeholder no
    # real activity ever references (2026-09-04, found on a real production
    # import: the project already had one seeded before the import ran, so
    # the old "only fill in a default if the project doesn't have one yet"
    # rule left every genuinely-imported calendar non-default). Tracks the
    # real ORM object, not just an id, since it may turn out to be either a
    # freshly created row or one matched to an existing same-named calendar.
    explicit_default_object_id = next((pc.object_id for pc in parsed.calendars if pc.is_default), None)
    if explicit_default_object_id is not None:
        default_calendar_assigned = False
    explicit_default_calendar: Calendar | None = None
    hours_by_calendar: dict[str, Decimal] = {}
    for pc in parsed.calendars:
        hours_by_calendar.setdefault(pc.object_id, _net_hours_per_day(pc.day_start, pc.day_end, pc.breaks))
        existing = next((c for c in existing_calendars if calendar_matches(c, pc)), None)
        if existing is not None:
            calendar_real_id_by_object_id[pc.object_id] = existing.id
            if pc.object_id == explicit_default_object_id:
                explicit_default_calendar = existing
            continue
        make_default = not default_calendar_assigned and pc.is_default
        calendar = Calendar(
            id=uuid.uuid4(), project_id=project_id, name=pc.name, is_project_default=make_default,
            day_start_time=pc.day_start, day_end_time=pc.day_end,
            # Calendar.whole_day_scheduling defaults to True (2026-07-13, per
            # Maro — a deliberate Prosota-native UX choice: day-only
            # granularity for schedules built inside the app). Wrong for a
            # P6 import specifically — whole-day mode discards a real
            # imported activity's own historical start time-of-day entirely
            # (pushes to the next whole day if it isn't exactly at
            # day_start_time) and rounds every duration up to a whole extra
            # day, both silently diverging from P6's own hour-precision
            # dates (2026-09-04, found chasing a real PV mismatch Maro
            # caught against his own P6 export).
            whole_day_scheduling=False,
            **{_P6_DAY_TO_WORKS_FIELD[d]: working for d, working in pc.works.items()},
        )
        if make_default:
            default_calendar_assigned = True
        if pc.object_id == explicit_default_object_id:
            explicit_default_calendar = calendar
        if first_created_calendar is None:
            first_created_calendar = calendar
        db.add(calendar)
        calendar_real_id_by_object_id[pc.object_id] = calendar.id
        for i, (b_start, b_end) in enumerate(pc.breaks):
            db.add(CalendarBreak(id=uuid.uuid4(), calendar_id=calendar.id, label=f"Break {i + 1}", start_time=b_start, end_time=b_end))
        for ex in pc.exceptions:
            db.add(CalendarException(
                id=uuid.uuid4(), calendar_id=calendar.id, label="Imported exception",
                start_date=ex.start_date, end_date=ex.end_date, is_working=ex.is_working,
                start_time=ex.start_time, end_time=ex.end_time,
            ))
    if explicit_default_calendar is not None:
        await calendar_service._clear_existing_default(db, project_id, exclude_id=explicit_default_calendar.id)
        explicit_default_calendar.is_project_default = True
    elif not default_calendar_assigned and first_created_calendar is not None:
        first_created_calendar.is_project_default = True
    if parsed.calendars:
        default_pc = next((c for c in parsed.calendars if c.is_default), parsed.calendars[0])
        default_hours_per_day = _net_hours_per_day(default_pc.day_start, default_pc.day_end, default_pc.breaks) or Decimal(8)

    # --- Resources: reuse only matching name, type, rate and calendar ---
    existing_resources = await db.execute(
        select(Resource.id, Resource.name, Resource.resource_type, Resource.rate, Resource.calendar_id)
        .where(Resource.project_id == project_id)
    )
    # Preserve the first exact match and keep distinct incoming resource IDs
    # separate even when their source names and rates coincide.
    existing_by_key = {}
    for row in existing_resources:
        existing_by_key.setdefault((row.name, row.resource_type, row.rate, row.calendar_id), row.id)
    resource_real_id_by_object_id: dict[str, uuid.UUID] = {}
    resource_by_object_id: dict[str, ParsedResource] = {}
    for pr in parsed.resources:
        resource_by_object_id.setdefault(pr.object_id, pr)
        rate = pr.rate_per_unit or Decimal(0)
        # P6 prices labour/equipment per hour; Prosota prices them per day —
        # inverse of p6_export.py's own day-rate -> hourly conversion.
        # material/subcontractor/cost need no conversion (already priced
        # per whatever unit P6's "each" pricing means for them).
        if pr.is_hourly:
            rate = rate * default_hours_per_day
        resource_calendar_id = calendar_real_id_by_object_id.get(pr.calendar_object_id) if pr.calendar_object_id else None
        key = (pr.name, pr.resource_type, rate.quantize(Decimal(".01")), resource_calendar_id)
        if key in existing_by_key:
            resource_real_id_by_object_id[pr.object_id] = existing_by_key[key]
            continue
        resource = Resource(
            id=uuid.uuid4(), project_id=project_id, resource_type=pr.resource_type, name=pr.name,
            unit="day" if pr.is_hourly else "each", rate=rate,
            calendar_id=calendar_real_id_by_object_id.get(pr.calendar_object_id) if pr.calendar_object_id else None,
        )
        db.add(resource)
        resource_real_id_by_object_id[pr.object_id] = resource.id

    # --- UDF definitions: match existing project activity-UDFs by name, else create ---
    existing_udf_result = await db.execute(
        select(UserDefinedFieldDefinition).where(
            UserDefinedFieldDefinition.project_id == project_id, UserDefinedFieldDefinition.entity_type == "activity"
        )
    )
    existing_udf_by_name = {d.name: d for d in existing_udf_result.scalars().all()}
    udf_def_real_id_by_object_id: dict[str, uuid.UUID] = {}
    # A P6 UDF's own SubjectArea (Activity/WBS/Project) doesn't need its own
    # separate Prosota entity_type (2026-09-04, per Maro: "allow udfs for
    # all activity types") — Prosota already models both a P6 WBS node and
    # the P6 Project itself as real Activity rows (wbs_real_id_by_object_id
    # / root_activity_id below, both activity_type="wbs_summary"), so every
    # UDF here is created as a plain "activity" one and just gets its values
    # attached to whichever kind of Activity row P6 says it belongs on.
    for pu in parsed.udf_types:
        name = pu.title[:100]
        # A real P6 export can declare the same UDF title under more than one
        # SubjectArea (e.g. ObjectId 462 "Safety"/Project alongside ObjectId
        # 464 "Safety"/Activity — found importing MFG00659 - B1.xml,
        # 2026-09-09) — collapsed to the same entity_type="activity" name per
        # this loop's own header, so the second one is a genuine name
        # collision, not a distinct definition. existing_udf_by_name is
        # updated as each new definition is staged (not just seeded once from
        # the DB before the loop) so this second occurrence reuses the first
        # one instead of trying to INSERT a duplicate (project_id,
        # entity_type, name) and 500ing on uq_udf_definition_project_entity_name.
        existing = existing_udf_by_name.get(name)
        if existing is not None:
            udf_def_real_id_by_object_id[pu.object_id] = existing.id
            continue
        definition = UserDefinedFieldDefinition(
            id=uuid.uuid4(), project_id=project_id, entity_type="activity", name=name, data_type=pu.data_type,
        )
        db.add(definition)
        existing_udf_by_name[name] = definition
        udf_def_real_id_by_object_id[pu.object_id] = definition.id

    # P6's own Activity Id (e.g. "EC2430", distinct from Prosota's own
    # generated P/W/T/M code) has no dedicated column on Activity — captured
    # as a UDF instead, same as any other imported field with no direct
    # Prosota equivalent (2026-09-03, per Maro: "i didnt see any udf for the
    # P6 Activity ID... udfs need to be created to capture" it). Also doubles
    # as the join key for matching this file's own <BaselineProject>
    # snapshots back to the activities just imported (see the baseline
    # section below) — those carry the same stable Id, not the live
    # project's internal ObjectId.
    p6_activity_id_udf = existing_udf_by_name.get(_P6_ACTIVITY_ID_UDF_NAME)
    if p6_activity_id_udf is None:
        p6_activity_id_udf = UserDefinedFieldDefinition(
            id=uuid.uuid4(), project_id=project_id, entity_type="activity",
            name=_P6_ACTIVITY_ID_UDF_NAME, data_type="text",
        )
        db.add(p6_activity_id_udf)
    p6_activity_id_udf_id = p6_activity_id_udf.id

    # P6's own real Project Id (e.g. "JNH0001") — captured the same way,
    # but on the synthetic project-root Activity (root_activity_id, created
    # below) rather than per-imported-activity, since a project only has
    # one. Written after root_activity_id exists — see the value write
    # right after root_activity is created.
    p6_project_id_udf = existing_udf_by_name.get(_P6_PROJECT_ID_UDF_NAME)
    if p6_project_id_udf is None:
        p6_project_id_udf = UserDefinedFieldDefinition(
            id=uuid.uuid4(), project_id=project_id, entity_type="activity",
            name=_P6_PROJECT_ID_UDF_NAME, data_type="text",
        )
        db.add(p6_project_id_udf)
    p6_project_id_udf_id = p6_project_id_udf.id

    # P6's own real Actual Cost (2026-09-04, per Maro: "AC is blank...
    # something very wrong", then, on the fix: "actuals are derived from
    # the actual cost/resources spent etc. so it all has to align
    # intelligently... credibility is paramount"). Stashed the same way as
    # the Activity Id above, for the same reason: a schedule-linked Cost
    # Element only ever gets created once this variant is promoted to
    # master (sync_cost_element_from_resources's own is_master gate —
    # nothing exists yet at import time to write actuals onto). Applied at
    # promotion time via cost_sync.sync_activity_actuals — the exact same
    # function Scheduling's own "record Actual Cost against a resourced
    # activity" feature already uses (see that function's own docstring:
    # "matching how P6 captures Actual Cost alongside resource
    # assignments") — not a second, independently-invented write path.
    p6_actual_cost_udf = existing_udf_by_name.get(_P6_ACTUAL_COST_UDF_NAME)
    if p6_actual_cost_udf is None:
        p6_actual_cost_udf = UserDefinedFieldDefinition(
            id=uuid.uuid4(), project_id=project_id, entity_type="activity",
            name=_P6_ACTUAL_COST_UDF_NAME, data_type="cost",
        )
        db.add(p6_actual_cost_udf)
    p6_actual_cost_udf_id = p6_actual_cost_udf.id

    # --- WBS -> wbs_summary Activities, parent-before-child ---
    wbs_by_object_id: dict[str, ParsedWbs] = {w.object_id: w for w in parsed.wbs_nodes}
    wbs_real_id_by_object_id: dict[str, uuid.UUID] = {}
    wbs_sort_counter = 0

    # Per-role code cache (2026-09-04, per Maro: "took more than a minute
    # to... get to this part" — a real 148-activity/~20-WBS import was
    # calling _next_role_code once per row, each its own aggregate query;
    # ~170 sequential round trips just for numbering, before any actual
    # insert work). _next_role_codes_batch's own first call per role
    # (P/W/T/M — at most 4 across an entire import) finds the true starting
    # number from the DB; every following code for that same role is a
    # plain Python increment. Safe against interleaving with the WBS
    # recursion below (which needs a P/W code the instant each node
    # resolves, not in one final batch) since each role's own cache only
    # needs to be seeded once, however many are drawn from it after.
    next_seq_by_role: dict[str, int] = {}

    async def next_role_code_cached(role: str) -> str:
        if role not in next_seq_by_role:
            first = (await _next_role_codes_batch(db, project_id, role, 1))[0]
            next_seq_by_role[role] = int(first.split("-")[1])
            return first
        next_seq_by_role[role] += 1
        return f"{role}-{next_seq_by_role[role]:04d}"

    # One root Activity representing the true P6 <Project> itself (role P) —
    # in real P6, the Project always sits *above* the WBS tree as its own
    # distinct object (confirmed against a real file: <Project> and <WBS>
    # have entirely separate ObjectId sequences), so every top-level WBS
    # branch/activity in this file is really a *child* of the project, never
    # itself the project. The old code let every top-level WBS node (parent
    # nil) become its own separate P row — fine for Prosota's own
    # single-branch round-tripped exports, but wrong for a real multi-branch
    # P6 project (2026-09-03, per Maro's own screenshot: "Building 1",
    # "Garage 1" etc. each showing as their own P-000N when they should all
    # be W under one Saratoga-level P).
    root_activity_id = uuid.uuid4()
    root_code = await next_role_code_cached("P")
    root_activity = Activity(
        id=root_activity_id, code=root_code, wbs_role="P", project_id=project_id,
        schedule_variant_id=variant.id, schedule_period_id=period.id,
        task_name=parsed.project_name[:500], activity_type="wbs_summary", parent_id=None,
        p6_data={**parsed.project_fields, "_kind": "Project",
            "_enterprise_xml": parsed.enterprise_xml,
            "_project_xml": parsed.project_xml, "_shared_xml": parsed.shared_xml,
            "_calendar_map": {k: str(v) for k, v in calendar_real_id_by_object_id.items()},
            "_udf_map": {k: str(v) for k, v in udf_def_real_id_by_object_id.items()},
            "_resource_fields": {str(resource_real_id_by_object_id[k]): v for k, v in parsed.resource_fields.items() if k in resource_real_id_by_object_id},
            "_resource_map": {k: str(v) for k, v in resource_real_id_by_object_id.items()}},
        sort_order=-1,
    )
    _apply_computed_fields(root_activity)
    db.add(root_activity)

    async def resolve_wbs(object_id: str, visiting: set[str]) -> uuid.UUID:
        if object_id in wbs_real_id_by_object_id:
            return wbs_real_id_by_object_id[object_id]
        pw = wbs_by_object_id.get(object_id)
        if pw is None:
            raise KeyError(object_id)
        if object_id in visiting:
            skipped.append(f"WBS \"{pw.name}\" is part of a circular parent chain — imported under the project root.")
            parent_real_id = root_activity_id
        else:
            visiting = visiting | {object_id}
            # No P6 parent (a true top-level WBS branch, e.g. "Building 1")
            # nests under the synthetic project-root Activity above, not at
            # Prosota's own top level — see root_activity_id's own header.
            parent_real_id = root_activity_id
            if pw.parent_object_id is not None and pw.parent_object_id in wbs_by_object_id:
                try:
                    parent_real_id = await resolve_wbs(pw.parent_object_id, visiting)
                except KeyError:
                    parent_real_id = root_activity_id
        nonlocal wbs_sort_counter
        # Brand-new leaf, same as bulk_generate.py's own plan_activity —
        # promotion to wbs_summary happens in the final _recompute_hierarchy
        # pass below once every child is actually in place, not set here.
        role = _activity_role("task", parent_real_id)
        code = await next_role_code_cached(role)
        activity_id = uuid.uuid4()
        activity = Activity(
            id=activity_id, code=code, wbs_role=role, project_id=project_id,
            schedule_variant_id=variant.id, schedule_period_id=period.id,
            task_name=pw.name[:500], activity_type="task", parent_id=parent_real_id,
            p6_data={**pw.source_fields, "_kind": "WBS", "_sort_order": wbs_sort_counter},
            sort_order=wbs_sort_counter, commentary=pw.commentary,
        )
        wbs_sort_counter += 1
        _apply_computed_fields(activity)
        db.add(activity)
        wbs_real_id_by_object_id[object_id] = activity_id
        return activity_id

    for object_id in list(wbs_by_object_id):
        try:
            await resolve_wbs(object_id, set())
        except KeyError:
            skipped.append(f"WBS \"{wbs_by_object_id[object_id].name}\" references a parent that doesn't exist in this file.")

    # --- Activities (leaves only — every WBS node above is already its own wbs_summary Activity) ---
    activity_real_id_by_object_id: dict[str, uuid.UUID] = {}
    activity_by_object_id: dict[str, ParsedActivity] = {a.object_id: a for a in parsed.activities}
    activity_sort_counter = 0
    activity_real_id_by_p6_id: dict[str, tuple[uuid.UUID, str]] = {}
    for pa in parsed.activities:
        parent_real_id = wbs_real_id_by_object_id.get(pa.wbs_object_id) if pa.wbs_object_id else None
        if pa.wbs_object_id and parent_real_id is None:
            skipped.append(f"Activity \"{pa.name}\" references a WBS that doesn't exist in this file — imported under the project root.")
        # No WBS at all (or an unresolvable one) still belongs under the
        # project root, never fully detached — see root_activity_id's own
        # header for why a real P6 file has no true "top level" above it.
        if parent_real_id is None:
            parent_real_id = root_activity_id
        role = _activity_role(pa.activity_type, parent_real_id)
        code = await next_role_code_cached(role)
        activity_id = uuid.uuid4()
        # ActivityBase's own milestones_have_zero_duration validator 500s the
        # *response* serialization (not the import itself, which has no such
        # check) the moment anything later tries to read this row back — a
        # real bug found importing EC00610 - B1.xml (2026-07-16): P6's own
        # <PlannedDuration> is routinely nonzero on a Start/Finish Milestone
        # activity even though P6 treats it as a zero-length point in time,
        # so it can't be carried through verbatim the way a task's duration
        # is.
        duration_hours = Decimal(0) if is_milestone_type(pa.activity_type) else pa.duration_hours
        activity = Activity(
            id=activity_id, code=code, wbs_role=role, project_id=project_id,
            schedule_variant_id=variant.id, schedule_period_id=period.id,
            task_name=pa.name[:500], activity_type=pa.activity_type, parent_id=parent_real_id,
            sort_order=activity_sort_counter,
            duration_hours=duration_hours,
            duration_days=(duration_hours / (
                hours_by_calendar.get(pa.calendar_object_id) or default_hours_per_day
            )).quantize(Decimal("0.01")),
            pct_complete=pa.pct_complete,
            p6_data=pa.source_fields,
            # start/finish (2026-09-04, per Maro — a real historical import
            # showed PV=£0 for every activity, even long-completed ones):
            # scheduling_cpm.recompute_schedule below has its own "once an
            # activity has progress, its Start is a recorded fact" branch
            # (has_progress and a.start is not None) built specifically to
            # preserve an already-progressed activity's real position
            # instead of rescheduling it forward from the data date — but
            # it only fires when a.start is already set to *something*,
            # and this row's own .start was never set before that first
            # recompute ran. Every already-progressed activity (even ones
            # that finished years before the file's own DataDate) was
            # rescheduled as if starting fresh from the data date, PV's own
            # elapsed-fraction formula then always seeing "hasn't started
            # yet" and returning 0. Confirmed against the real file: this
            # activity's own <StartDate>/<FinishDate> already hold its real
            # 2010 position, identical to actual_start/actual_finish below.
            start=pa.start, finish=pa.finish,
            actual_start=pa.actual_start, actual_finish=pa.actual_finish,
            # status — P6's own <Status> is trusted directly when recognised
            # (2026-09-05, per Maro: "very aligned with the % completes and
            # status" — see p6_import_parse.py's own _STATUS_BY_NAME), the
            # same fact the whole "genuinely completed but PercentComplete=0"
            # milestone bug class (2026-09-04) existed specifically because
            # Prosota was heuristically re-deriving a status the file already
            # states outright. _derive_activity_status stays the fallback for
            # an unrecognised/missing value — the exact same derivation
            # ActivityForm's own Status field and _recompute_hierarchy's WBS
            # rollup already use, never a second, independently-guessed rule.
            status=pa.status or _derive_activity_status(pa.activity_type, pa.pct_complete, None, None, pa.actual_start),
            constraint_type=pa.constraint_type, constraint_date=pa.constraint_date,
            calendar_id=calendar_real_id_by_object_id.get(pa.calendar_object_id) if pa.calendar_object_id else None,
            commentary=pa.commentary,
            # P6's own real, distinct Duration % Complete (2026-09-04, per
            # Maro: "duration % complete is different from schedule %
            # complete... both and more exist in P6") — scaled *100 to
            # match Prosota's own 0-100 convention every other
            # percent-complete field already uses (pct_complete above,
            # schedule_pct_complete), same as <PercentComplete>'s own *100
            # a few lines up. Display-only — PV is driven by this
            # activity's own bl_start/bl_finish instead (see
            # Activity.duration_pct_complete's own docstring).
            duration_pct_complete=(
                pa.duration_pct_complete * 100 if pa.duration_pct_complete is not None else None
            ),
            # Units % Complete (2026-09-05, per Maro: "unit percent
            # complete") — same *100 scaling, visibility only (see
            # Activity.units_pct_complete's own docstring for why it
            # doesn't drive EV for this file).
            units_pct_complete=pa.units_pct_complete * 100 if pa.units_pct_complete is not None else None,
        )
        activity_sort_counter += 1
        _apply_computed_fields(activity)
        # P6's own real, resource-loaded Remaining Duration (2026-09-05, per
        # Maro: real comparison found Prosota showing 16.2 days remaining
        # where P6 showed 6 — _apply_computed_fields's own naive
        # duration_hours x (1 - pct_complete/100) has no way to reproduce
        # P6's actual re-projected remaining duration; see
        # ParsedActivity.remaining_duration_hours's own docstring). Applied
        # after _apply_computed_fields specifically to override its naive
        # result — display-only, same as the field itself, so no
        # self-expiring freshness gate needed: the next time anyone edits
        # this activity in Prosota, the normal service-layer call to
        # _apply_computed_fields recomputes it fresh, same as before this
        # existed.
        activity.total_float_hours = Decimal(pa.source_fields["TotalFloat"]) if pa.source_fields.get("TotalFloat") else None
        activity.free_float_hours = Decimal(pa.source_fields["FreeFloat"]) if pa.source_fields.get("FreeFloat") else None
        activity.is_critical = activity.total_float_hours <= 0 if activity.total_float_hours is not None else None
        if pa.remaining_duration_hours is not None:
            activity.remaining_duration_hours = pa.remaining_duration_hours
        db.add(activity)
        activity_real_id_by_object_id[pa.object_id] = activity_id
        if pa.code:
            activity_real_id_by_p6_id[pa.code] = (activity_id, code)

    # --- Relationships — validated against a real cycle check before any insert, same as bulk_generate.py ---
    def resolve_activity(object_id: str) -> uuid.UUID | None:
        return activity_real_id_by_object_id.get(object_id) or wbs_real_id_by_object_id.get(object_id)

    resolved = [
        (resolve_activity(rel.predecessor_object_id), resolve_activity(rel.successor_object_id), rel)
        for rel in parsed.relationships
    ]
    cyclic_pairs = _cycle_closing_pairs([
        (pred, succ) for pred, succ, _ in resolved if pred is not None and succ is not None
    ])
    relationship_edges: list[tuple[uuid.UUID, uuid.UUID, ParsedRelationship]] = []
    # Prosota allows only one relationship row per ordered (predecessor,
    # successor, relationship_type) triple (uq_activity_relationship_pair) — a
    # real external P6 file can legitimately list the exact same triple twice
    # (e.g. once from each side's own Relationship block), which P6 itself
    # tolerates but Prosota's schema doesn't. First one wins; found importing
    # EC00610 - B1.xml (2026-07-16), which 500'd on the second insert before
    # this dedupe. A genuinely *different* type between the same pair (e.g. a
    # 320h Start-to-Start alongside a separate 560h Finish-to-Start — found
    # 2026-09-04 re-verifying EC00610.xml against P6's own report) is real P6
    # data, not a duplicate, and is now allowed through (see
    # uq_activity_relationship_pair's own migration/model comment).
    seen_triples: set[tuple[uuid.UUID, uuid.UUID, str]] = set()
    for predecessor_id, successor_id, rel in resolved:
        if predecessor_id is None or successor_id is None:
            skipped.append("A relationship referenced an activity that wasn't imported — skipped.")
            continue
        triple = (predecessor_id, successor_id, rel.relationship_type)
        if triple in seen_triples:
            skipped.append("Duplicate relationship between the same two activities (same type) — skipped (only one is kept).")
            continue
        seen_triples.add(triple)
        if (predecessor_id, successor_id) in cyclic_pairs:
            skipped.append(f"A relationship between \"{rel.predecessor_object_id}\" and \"{rel.successor_object_id}\" would create a circular dependency — skipped.")
            continue
        relationship_edges.append((predecessor_id, successor_id, rel))

    relationship_count = 0
    for predecessor_id, successor_id, rel in relationship_edges:
        db.add(ActivityRelationship(
            id=uuid.uuid4(), predecessor_id=predecessor_id, successor_id=successor_id,
            relationship_type=rel.relationship_type, lag_hours=rel.lag_hours,
        ))
        relationship_count += 1

    # --- Resource assignments ---
    assignment_count = 0
    # Separate P6 assignment ObjectIds are distinct records, even when their
    # resource, activity and units happen to match. Never silently collapse them.
    seen_assignment_ids: set[str] = set()
    for asg in parsed.assignments:
        if asg.object_id and asg.object_id in seen_assignment_ids:
            raise HTTPException(422, "Duplicate P6 resource assignment ObjectId; resolve the source ambiguity before importing.")
        if asg.object_id:
            seen_assignment_ids.add(asg.object_id)
        activity_id = activity_real_id_by_object_id.get(asg.activity_object_id)
        resource_id = resource_real_id_by_object_id.get(asg.resource_object_id)
        if activity_id is None or resource_id is None:
            skipped.append("A resource assignment referenced an activity or resource that wasn't imported — skipped.")
            continue
        pa = activity_by_object_id.get(asg.activity_object_id)
        parsed_resource = resource_by_object_id.get(asg.resource_object_id)
        if parsed_resource is not None and parsed_resource.resource_type == "material":
            db.add(ResourceAssignment(id=uuid.uuid4(), activity_id=activity_id, resource_id=resource_id, quantity=asg.planned_units, p6_data=asg.source_fields))
        else:
            duration_hours = pa.duration_hours if pa is not None and pa.duration_hours else Decimal(0)
            utilisation = (asg.planned_units / duration_hours * Decimal(100)) if duration_hours else Decimal(100)
            utilisation = min(Decimal(100), max(Decimal("0.01"), utilisation))
            # planned_hours (P6's own exact PlannedUnits, unclamped) is what
            # actually drives budget (resource_costing.py:_labour_days) —
            # utilisation_pct above is kept only for display/edit in the UI.
            # Deriving THAT from planned_units/duration_hours and using it
            # to drive real money is exactly what leaked a penny of BAC
            # error on a real P6 import once duration_hours got multiplied
            # back in (2026-09-06) — planned_hours sidesteps it entirely by
            # never rounding the intermediate percentage at all.
            db.add(ResourceAssignment(
                id=uuid.uuid4(), activity_id=activity_id, resource_id=resource_id,
                utilisation_pct=utilisation, planned_hours=asg.planned_units, p6_data=asg.source_fields,
            ))
        assignment_count += 1

    # --- UDF values ---
    udf_value_count = 0
    # Project-subject-area values (2026-09-04, per Maro: "allow udfs for all
    # activity types") — attach to the synthetic project-root Activity, the
    # same row every top-level WBS branch already nests under.
    for v in parsed.project_udf_values:
        definition_id = udf_def_real_id_by_object_id.get(v.udf_type_object_id)
        if definition_id is None:
            continue
        db.add(UserDefinedFieldValue(
            id=uuid.uuid4(), field_definition_id=definition_id, record_id=root_activity_id,
            value_text=v.text, value_number=v.number, value_date=v.date_value,
        ))
        udf_value_count += 1
    # P6's own real Project Id (2026-09-07, per Maro — see
    # _P6_PROJECT_ID_UDF_NAME's own header) — captured onto the same
    # project-root Activity row a re-export can read it back off later.
    if parsed.project_id_code:
        db.add(UserDefinedFieldValue(
            id=uuid.uuid4(), field_definition_id=p6_project_id_udf_id, record_id=root_activity_id,
            value_text=parsed.project_id_code,
        ))
        udf_value_count += 1
    # WBS-subject-area values, onto each WBS node's own real wbs_summary Activity row.
    for pw in parsed.wbs_nodes:
        wbs_activity_id = wbs_real_id_by_object_id.get(pw.object_id)
        if wbs_activity_id is None:
            continue
        for v in pw.udf_values:
            definition_id = udf_def_real_id_by_object_id.get(v.udf_type_object_id)
            if definition_id is None:
                continue
            db.add(UserDefinedFieldValue(
                id=uuid.uuid4(), field_definition_id=definition_id, record_id=wbs_activity_id,
                value_text=v.text, value_number=v.number, value_date=v.date_value,
            ))
            udf_value_count += 1
    for pa in parsed.activities:
        activity_id = activity_real_id_by_object_id.get(pa.object_id)
        if activity_id is None:
            continue
        if pa.code:
            db.add(UserDefinedFieldValue(
                id=uuid.uuid4(), field_definition_id=p6_activity_id_udf_id, record_id=activity_id,
                value_text=pa.code,
            ))
            udf_value_count += 1
        if pa.actuals is not None:
            db.add(UserDefinedFieldValue(
                id=uuid.uuid4(), field_definition_id=p6_actual_cost_udf_id, record_id=activity_id,
                value_number=pa.actuals,
            ))
            udf_value_count += 1
        for v in pa.udf_values:
            definition_id = udf_def_real_id_by_object_id.get(v.udf_type_object_id)
            if definition_id is None:
                continue
            db.add(UserDefinedFieldValue(
                id=uuid.uuid4(), field_definition_id=definition_id, record_id=activity_id,
                value_text=v.text, value_number=v.number, value_date=v.date_value,
            ))
            udf_value_count += 1

    # --- Baselines: this file's own <BaselineProject> snapshots, matched
    # back to the activities just imported by P6's stable Activity Id
    # (2026-09-03, per Maro: "i also exported it with two baselines, i need
    # those to be captured as well"). WBS/summary rows have no P6 Activity Id
    # of their own to match on, so only leaf activities get a snapshot —
    # same scope p6_export.py's own UDF capture already keeps to
    # (activity-level only).
    baseline_count = 0
    real_baseline_id_by_object_id: dict[str, uuid.UUID] = {}
    imported_baseline_ids: list[uuid.UUID] = []
    for pb in parsed.baselines:
        baseline = ScheduleBaseline(
            id=uuid.uuid4(), schedule_period_id=period.id,
            name=pb.name[:200], baseline_date=pb.data_date or date.today(),
            p6_data={"xml": pb.source_xml,
                "calendars": {k: str(v) for k, v in calendar_real_id_by_object_id.items()},
                "resources": {k: str(v) for k, v in resource_real_id_by_object_id.items()},
                "udfs": {k: str(v) for k, v in udf_def_real_id_by_object_id.items()}},
        )
        db.add(baseline)
        matched = 0
        for pba in pb.activities:
            match = activity_real_id_by_p6_id.get(pba.p6_activity_id)
            if match is None:
                continue
            activity_id, prosota_code = match
            db.add(ScheduleBaselineActivity(
                id=uuid.uuid4(), baseline_id=baseline.id, activity_id=activity_id, code=prosota_code,
                start=pba.start, finish=pba.finish, duration_hours=pba.duration_hours, budget=pba.budget,
            ))
            matched += 1
        baseline_activity_map = {a.object_id: activity_real_id_by_p6_id[a.p6_activity_id][0]
            for a in pb.activities if a.object_id and a.p6_activity_id in activity_real_id_by_p6_id}
        for rel in pb.relationships:
            pred = baseline_activity_map.get(rel.predecessor_object_id)
            succ = baseline_activity_map.get(rel.successor_object_id)
            if pred is not None and succ is not None:
                db.add(ScheduleBaselineRelationship(baseline_id=baseline.id, predecessor_id=pred,
                    successor_id=succ, relationship_type=rel.relationship_type, lag_hours=rel.lag_hours))
        if matched == 0 and pb.activities:
            skipped.append(f"Baseline \"{pb.name}\" had no activities matching this import — skipped.")
        else:
            baseline_count += 1
            imported_baseline_ids.append(baseline.id)
            if pb.object_id:
                real_baseline_id_by_object_id[pb.object_id] = baseline.id

    await db.commit()

    # Assign whichever baseline P6 itself has assigned (2026-09-04, per Maro:
    # "if there are multiple in P6, its clear which baseline is assigned...
    # it should also be assigned on import") — matched via
    # CurrentBaselineProjectObjectId when the file says so explicitly, else
    # the sole baseline only for older files omitting the assignment field.
    # An explicitly empty field means current project, not the saved baseline. Two or
    # more baselines with no explicit "current" marker are left unassigned
    # rather than guessed, same as everywhere else in this import.
    assign_baseline_id: uuid.UUID | None = None
    if parsed.current_baseline_object_id is not None:
        assign_baseline_id = real_baseline_id_by_object_id.get(parsed.current_baseline_object_id)
    elif not parsed.baseline_assignment_specified and len(imported_baseline_ids) == 1:
        assign_baseline_id = imported_baseline_ids[0]
    if assign_baseline_id is not None:
        await schedule_baseline.assign_baseline(db, assign_baseline_id)

    # Import is a snapshot operation. Scheduling is a separate, explicit
    # user action; do not replace P6 dates/float with Prosota's CPM results.
    await _recompute_hierarchy(db, period.id)
    # No Cost Element sync here (2026-09-04, per Maro — same "over a
    # minute" report): this variant is always freshly created and never
    # master (see this function's own header), and
    # sync_cost_element_from_resources's own is_master gate makes every one
    # of these calls a guaranteed no-op — up to ~300 round trips
    # (db.get(Activity) + db.get(ScheduleVariant) each) accomplishing
    # nothing. promote_variant's own batched
    # sync_cost_elements_from_resources_bulk is what actually creates these
    # once this variant is promoted to master.

    return P6ImportSummary(
        schedule_variant_id=variant.id, schedule_period_id=period.id, variant_name=variant.name,
        calendar_count=len(calendar_real_id_by_object_id), resource_count=len(resource_real_id_by_object_id),
        activity_count=1 + len(wbs_real_id_by_object_id) + len(activity_real_id_by_object_id),
        relationship_count=relationship_count, assignment_count=assignment_count, udf_value_count=udf_value_count,
        baseline_count=baseline_count, skipped=_collapse_repeated_messages(skipped),
    )


@dataclass
class ProgressUpdateSummary:
    matched: int = 0
    unmatched: list[str] = field(default_factory=list)
    cost_elements_updated: int = 0


async def apply_progress_snapshot(
    db: AsyncSession, project_id: uuid.UUID, schedule_period_id: uuid.UUID, rows: list[ParsedProgressRow],
    as_of_date: date | None = None,
) -> ProgressUpdateSummary:
    """Applies one P6 Excel progress extract onto an already-imported
    schedule's own activities (2026-09-04, per Maro — a series of monthly
    P6 Excel exports, each simulating progress a month further along, meant
    to be layered onto a schedule already brought in via import_pmxml above
    and captured as a chronological run of baselines so the PV/EV/AC Trend
    chart has real data). NOT a fresh import — a targeted update of
    status/actual dates/% complete on existing rows, matched by the "P6
    Activity ID" UDF value import_pmxml already captures per activity, plus
    each matched activity's own linked (source="schedule") Cost Element's
    actual cost. Doesn't touch duration/relationships/calendar, so no CPM
    recompute is needed here — only progress moves, never the plan.

    Status -> Prosota's own 4-state machine (_apply_status_change, the
    single authoritative place status/pct_complete/actual dates get derived
    together — same function ActivityForm's own Status field already goes
    through) drives the reset semantics (clearing suspend_date/resume_date
    etc.), then this overwrites pct_complete/actual_start/actual_finish
    with the real historical values P6 already computed for this exact
    date, rather than leaving _apply_status_change's own "now"-based
    defaults. In Progress has no direct "% Complete" column in this report
    (unlike a full PMXML export's own <PercentComplete>) — approximated as
    EV/BAC (both already P6-computed), clamped to 1-99: a real cost overrun
    can push EV above BAC, which would otherwise misrepresent a genuinely
    in-progress activity as complete if taken at face value.

    as_of_date advances the SchedulePeriod's own start_date (the anchor
    scheduling_cpm.data_date_for_period reads for every PV/SPI calc this
    schedule drives — see compute_schedule_linked_evm's own docstring) to
    match this extract's date (2026-09-04, per Maro's own real-data catch:
    "the current working schedule is based on the October snapshot but the
    data date is still 1st May" — import_pmxml anchors it once at the
    original import, but nothing advanced it as later snapshots moved
    progress forward, so PV stayed evaluated against the wrong, stale
    date). Left unset only for a caller with no real "as of" date to
    apply — the field is optional so tests exercising just the progress
    fields aren't forced to fabricate one.
    """
    if as_of_date is not None:
        period = await db.get(SchedulePeriod, schedule_period_id)
        if period is not None:
            period.start_date = as_of_date
            # Keep the Cost Plan's own (deliberately separate) live Period in
            # step with each new monthly snapshot too — see promote_variant's
            # matching comment (schedule_variant.py) for why this anchor
            # exists at all. Without this, only the *initial* import's data
            # date ever reaches Cost Plan's PV, and every later snapshot's
            # progress moves the schedule forward while Cost Plan keeps
            # computing PV against the stale original date.
            cost_period = await cost_sync._get_or_create_live_period(db, project_id)
            cost_period.start_date = as_of_date

    udf_def = (await db.execute(
        select(UserDefinedFieldDefinition).where(
            UserDefinedFieldDefinition.project_id == project_id,
            UserDefinedFieldDefinition.entity_type == "activity",
            UserDefinedFieldDefinition.name == _P6_ACTIVITY_ID_UDF_NAME,
        )
    )).scalar_one_or_none()
    if udf_def is None:
        raise HTTPException(
            status_code=422,
            detail="This project has no \"P6 Activity ID\" UDF yet — import a PMXML file into it first.",
        )

    udf_values = (await db.execute(
        select(UserDefinedFieldValue).where(UserDefinedFieldValue.field_definition_id == udf_def.id)
    )).scalars().all()
    activity_id_by_p6_id: dict[str, uuid.UUID] = {v.value_text: v.record_id for v in udf_values if v.value_text}

    activities = (await db.execute(
        select(Activity).where(Activity.schedule_period_id == schedule_period_id)
    )).scalars().all()
    activity_by_id = {a.id: a for a in activities}

    elements = (await db.execute(
        select(CostElement).where(
            CostElement.linked_activity_id.in_(activity_by_id.keys()), CostElement.source == "schedule",
        )
    )).scalars().all()
    element_by_activity_id = {e.linked_activity_id: e for e in elements}

    _STATUS_BY_P6_TEXT: dict[str, ActivityStatus] = {
        "Not Started": "planned", "In Progress": "in_progress", "Completed": "completed",
    }

    summary = ProgressUpdateSummary()
    now = datetime.now()
    for row in rows:
        activity_id = activity_id_by_p6_id.get(row.activity_id)
        activity = activity_by_id.get(activity_id) if activity_id is not None else None
        if activity is None:
            summary.unmatched.append(row.activity_id)
            continue
        summary.matched += 1

        target = _STATUS_BY_P6_TEXT.get(row.status, "planned")
        _apply_status_change(activity, target, now)
        if target == "completed":
            activity.actual_start = row.start or activity.actual_start
            activity.actual_finish = row.finish or activity.actual_finish
        elif target == "in_progress":
            activity.actual_start = row.start or activity.actual_start
            activity.actual_finish = None
            # Trust the extract's own reported forecast finish for this
            # exact snapshot date, rather than letting Prosota's own CPM
            # engine recompute one from duration+calendar (2026-09-04, per
            # Maro: "it needs to be the exact match or Prosota loses
            # complete credibility"). Found chasing a real per-activity PV
            # mismatch: Prosota's own duration-to-date math (even after
            # fixing whole_day_scheduling) still lands roughly 2 days off
            # P6's own reported finish for an in-progress activity — this
            # bypasses that reconciliation question entirely by using the
            # number P6 already computed, the same way actual_finish
            # already does for a completed one. Nothing recomputes .finish
            # again after this (no CPM pass runs inside this function), so
            # it survives into whatever baseline gets captured next.
            activity.finish = row.finish or activity.finish
            if row.bac is not None and row.bac != 0 and row.earned_value_cost is not None:
                pct = row.earned_value_cost / row.bac * Decimal(100)
                activity.pct_complete = min(Decimal(99), max(Decimal(1), pct)).quantize(Decimal("1"))
        _apply_computed_fields(activity)

        element = element_by_activity_id.get(activity.id)
        if element is not None and row.actual_cost is not None:
            element.actuals = row.actual_cost
            if activity.pct_complete is not None:
                element.pct_complete = int(activity.pct_complete)
            summary.cost_elements_updated += 1

    await db.commit()
    return summary
