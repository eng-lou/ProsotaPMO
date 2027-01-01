from __future__ import annotations

import uuid
from collections import defaultdict
from datetime import datetime, time
from decimal import Decimal
from typing import Literal

from fastapi import HTTPException
from sqlalchemy import Integer, cast, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import load_only

from app.services.activity_refresh import refresh_changed_activities
from app.models.activity import Activity
from app.models.user_defined_field import VIEWABLE_4D_TYPE, UserDefinedFieldDefinition, UserDefinedFieldValue
from app.models.activity_code_history import ActivityCodeHistory
from app.models.activity_relationship import ActivityRelationship
from app.models.animation_profile import AnimationProfile
from app.models.calendar import Calendar
from app.models.cost_element import CostElement
from app.models.schedule_baseline import ScheduleBaseline, ScheduleBaselineActivity
from app.models.schedule_period import SchedulePeriod
from app.models.schedule_subproject import ScheduleSubproject
from app.models.schedule_variant import ScheduleVariant
from app.schemas.activity import (
    ActivityCreate,
    ActivityStatus,
    ActivityUpdate,
    _validate_constraint,
    _validate_suspend_resume,
    amended_relationship_type,
    is_milestone_type,
    valid_relationship_types_for_successor,
)
from app.schemas.reassessment import ReassessmentCreate
from app.services import cost_sync, scheduling_cpm
from app.services.cost_element import _get_eac_method, compute_schedule_linked_evm, rollup_evm_from_totals
from app.services.reassessment import create_reassessment
from app.services.scheduling_cpm import data_date_time_for_period, default_day_start_times, elapsed_duration_fraction

_EVM_FIELDS = ("bac", "ac", "pv", "ev", "cv", "sv", "cpi", "spi", "eac", "etc", "bl_budget")


async def _attach_evm_fields(db: AsyncSession, activities: list[Activity]) -> None:
    """schedule_pct_complete, plus AC/PV/EV/CV/SV/CPI/SPI/BAC/EAC/ETC sourced
    from each activity's linked "schedule" Cost Element (if any) — see
    app/services/cost_sync.py. An activity with no resources assigned (no
    linked element yet) simply shows nulls for the cost-side fields, same
    "leave it blank rather than fake a number" rule used everywhere else.
    schedule_pct_complete itself needs no resources — it's a pure schedule
    figure. Batched (one query for the whole list) rather than per-activity,
    matching the resource-assignment N+1 fix in
    app/services/resource_assignment.py.

    PV is prorated against the activity's own BASELINE start/finish when one
    has been captured, live start/finish otherwise (2026-09-06, per Maro,
    reverting an earlier "confirmed correction" after real evidence proved
    it wrong: checked against a genuine P6-exported EVM table for four real
    in-progress activities at once, live-date proration matched none of
    them, while baseline-date proration — the exact same working-day-count
    formula below, just fed bl_start/bl_finish instead — matched three
    exactly and the fourth within a point. PMBOK's own definition backs
    this too: PV is "the value of work PLANNED to be done," a baseline
    concept by definition, not a live-schedule one — Fin. Var (d) tracking
    schedule variance was never in tension with PV also needing the
    baseline; both do). Falls back to live start/finish for an activity
    with no captured baseline (a hand-created Prosota activity, or one
    genuinely never baselined) — same "leave it blank/best-available rather
    than fake a number" pattern as everywhere else. The data date itself is
    each activity's schedule period's own data_date_for_period (moved by
    Reschedule), not the real wall-clock date — otherwise rescheduling the
    data date wouldn't move PV at all."""
    if not activities:
        return
    result = await db.execute(
        select(CostElement).where(
            CostElement.linked_activity_id.in_([a.id for a in activities]),
            CostElement.source == "schedule",
        )
    )
    elements_by_activity = {el.linked_activity_id: el for el in result.scalars().all()}
    period_ids = {a.schedule_period_id for a in activities}
    periods = list((await db.execute(select(SchedulePeriod).where(SchedulePeriod.id.in_(period_ids)))).scalars().all())
    # SchedulePeriod has no project_id of its own (it's scoped by
    # schedule_variant_id, not project — see app/models/schedule_period.py) —
    # Activity already denormalizes project_id directly, so that's used here
    # instead of an extra join through ScheduleVariant.
    project_id_by_period_id = {a.schedule_period_id: a.project_id for a in activities}
    default_starts = await default_day_start_times(db, {a.project_id for a in activities})
    data_dates = {
        p.id: data_date_time_for_period(p, default_starts.get(project_id_by_period_id.get(p.id), time(8, 0)))
        for p in periods
    }
    # One _CalendarLookup per distinct project among these activities (almost
    # always just one — every real caller passes a single-project batch, see
    # this function's own header) — elapsed_duration_fraction now needs the
    # activity's own resolved calendar, not just its start/finish.
    calendar_lookups = {
        project_id: await scheduling_cpm._build_calendar_lookup(db, project_id)
        for project_id in {a.project_id for a in activities}
    }
    # Which PMBOK EAC formula each project has chosen (2026-09-08, Project.
    # eac_method) — one lookup per distinct project among this batch, same
    # shape as calendar_lookups above.
    eac_methods = {
        project_id: await _get_eac_method(db, project_id)
        for project_id in {a.project_id for a in activities}
    }
    baseline_budgets = dict((await db.execute(
        select(ScheduleBaselineActivity.activity_id, ScheduleBaselineActivity.budget)
        .join(ScheduleBaseline, ScheduleBaseline.id == ScheduleBaselineActivity.baseline_id)
        .where(ScheduleBaseline.is_active.is_(True), ScheduleBaseline.schedule_period_id.in_(period_ids),
               ScheduleBaselineActivity.budget.is_not(None))
    )).all())
    edited_budgets = {}
    edited_activities = {a.id: a for a in activities if (a.p6_data or {}).get("_resource_plan_edited")}
    if edited_activities:
        from app.models.resource_assignment import ResourceAssignment
        from app.models.resource import Resource
        from app.services.resource_costing import compute_assignment_budget_raw
        edited_budgets = {aid: Decimal(a.p6_data.get("PlannedExpenseCost") or 0) for aid, a in edited_activities.items()}
        pairs = (await db.execute(select(ResourceAssignment, Resource).join(Resource, Resource.id == ResourceAssignment.resource_id)
            .where(ResourceAssignment.activity_id.in_(edited_activities)))).all()
        for assignment, resource in pairs:
            activity = edited_activities[assignment.activity_id]
            lookup = calendar_lookups[activity.project_id]
            edited_budgets[activity.id] += compute_assignment_budget_raw(resource, activity, assignment, lookup.hours_per_day(lookup.resolve(activity)))
    # P6 can estimate ETC from remaining activity costs instead of CPI.
    # Resolve the imported WBS policy (including the project root) for each leaf.
    forecast_policies = {
        row.id: (row.parent_id, row.policy)
        for row in (await db.execute(select(
            Activity.id, Activity.parent_id,
            Activity.p6_data["EarnedValueETCComputeType"].as_string().label("policy"),
        ).where(Activity.schedule_period_id.in_(period_ids),
                Activity.activity_type == "wbs_summary"))).all()
    }
    for a in activities:
        data_date = data_dates[a.schedule_period_id]
        lookup = calendar_lookups[a.project_id]
        calendar = lookup.resolve(a)
        # P6 snapshots preserve dates without running CPM. Derive the leaf
        # display duration from hours even when the stored display cache is empty.
        if a.activity_type != "wbs_summary":
            from sqlalchemy.orm.attributes import set_committed_value
            hours_per_day = lookup.hours_per_day(calendar)
            set_committed_value(a, "duration_days", (
                (a.duration_hours / hours_per_day).quantize(Decimal("0.01"))
                if a.duration_hours is not None and hours_per_day > 0 else None
            ))
        pv_start = a.bl_start if a.bl_start is not None and a.bl_finish is not None else a.start
        pv_finish = a.bl_finish if a.bl_start is not None and a.bl_finish is not None else a.finish
        fraction = elapsed_duration_fraction(lookup, calendar, pv_start, pv_finish, data_date)
        # "Schedule % Complete" (this field itself was internally called
        # duration_pct_complete before a 2026-09-03 rename, per Maro:
        # "rename Duration % to Schedule %" — unrelated to, and not to be
        # confused with, the real Activity.duration_pct_complete column
        # added 2026-09-04 above; that one is P6's own distinct Duration %
        # Complete concept, imported verbatim, not Prosota's own calendar
        # calculation this field represents) — how far along its own
        # BASELINE schedule this activity should be, distinct from the
        # manually-assessed pct_complete (Physical % Complete) that drives
        # EV. The direct transparency aid Maro asked for: exactly the input
        # PV below is prorated from.
        a.schedule_pct_complete = (fraction * Decimal(100)).quantize(Decimal("0.01")) if fraction is not None else None

        element = elements_by_activity.get(a.id)
        source = getattr(a, "p6_data", None) or {}
        if source or a.id in baseline_budgets:
            from types import SimpleNamespace
            def source_sum(keys):
                values = [Decimal(source[k]) for k in keys if source.get(k) is not None]
                return sum(values, Decimal(0)) if values else None
            imported_budget = source_sum(("PlannedLaborCost", "PlannedNonLaborCost", "PlannedMaterialCost", "PlannedExpenseCost"))
            element = SimpleNamespace(
                budget=edited_budgets[a.id] if a.id in edited_budgets else imported_budget if imported_budget is not None else element.budget if element is not None else None,
                bl_budget=element.bl_budget if element is not None and element.bl_budget is not None else baseline_budgets.get(a.id),
                actuals=element.actuals if element is not None else source_sum(("ActualLaborCost", "ActualNonLaborCost", "ActualMaterialCost", "ActualExpenseCost")),
                pct_complete=a.pct_complete,
            )
        if element is None:
            for field in _EVM_FIELDS:
                setattr(a, field, None)
            continue
        evm = compute_schedule_linked_evm(element, pv_start, pv_finish, data_date, lookup, calendar, eac_methods[a.project_id])
        parent_id, policy, seen = a.parent_id, None, set()
        while parent_id in forecast_policies and parent_id not in seen:
            seen.add(parent_id)
            parent_id, policy = forecast_policies[parent_id]
            if policy:
                break
        # Preserve the supplied remaining-cost estimate while the imported
        # progress/resource plan is unchanged. Later edits use live formulas.
        if (source and policy == "ETC = Remaining Cost for Activity"
                and not source.get("_resource_plan_edited")
                and a.pct_complete == Decimal(source.get("PercentComplete") or 0) * 100
                and evm["ac"] == source_sum(("ActualLaborCost", "ActualNonLaborCost", "ActualMaterialCost", "ActualExpenseCost"))):
            remaining = source_sum(("RemainingLaborCost", "RemainingNonLaborCost", "RemainingMaterialCost", "RemainingExpenseCost"))
            if remaining is not None:
                evm["etc"] = remaining
                evm["eac"] = remaining + (evm["ac"] or Decimal(0))
        for field in _EVM_FIELDS:
            setattr(a, field, evm[field])


def _sum_if_any(values: list[Decimal | None]) -> Decimal | None:
    """None if every value is None (no cost data anywhere in this subtree —
    stays blank, same "leave it blank rather than fake a zero" rule
    _attach_evm_fields above already documents), otherwise the sum of
    whichever ones are actually set. A WBS summary with, say, structural
    activities costed and architectural ones not yet resourced still gets a
    real partial rollup rather than going blank the moment *any* sibling
    lacks a cost element."""
    present = [v for v in values if v is not None]
    return sum(present, Decimal(0)).quantize(Decimal("0.01")) if present else None


def _rollup_wbs_evm_fields(ordered: list[Activity], children: dict[uuid.UUID | None, list[Activity]]) -> None:
    """Sums each WBS summary's own BAC/AC/PV/EV from its direct children,
    then re-derives CV/SV/CPI/SPI from those summed totals via
    rollup_evm_from_totals (app/services/cost_element.py — see that
    function's own header for why summing is correct for BAC/AC/PV/EV but
    a *ratio* like CPI/SPI has to be recomputed fresh, never summed or
    averaged directly). 2026-07-15, per Maro: "rollup the bac and eac and
    etc" — a WBS summary/root activity never has its own linked Cost
    Element (only leaf task activities get resourced by Generate Schedule
    or manual assignment), so _attach_evm_fields above always left every
    wbs_summary row blank; this fills them in from what's actually
    underneath.

    EAC/ETC are the one exception to "recompute from the aggregate,
    never sum": unlike CPI (a ratio, wrong to average), EAC is itself
    already a dollar *forecast* — each activity's own EAC is genuinely
    additive, the same way BAC/AC/PV/EV are, and that's what a real
    rolled-up cost-at-completion actually means (PMBOK: the total
    project EAC is the sum of every work package's own EAC). Recomputing
    EAC as (summed BAC)/(aggregate CPI) instead — this function's own
    original approach — blends every activity's individual cost
    performance into one portfolio-wide ratio before applying it to the
    whole remaining budget, which is a different (and less accurate)
    number than the real remaining-cost forecast whenever performance
    varies activity to activity, exactly as it does on a real schedule.
    Confirmed against a real P6 file (2026-09-04, per Maro's own P6
    export vs Prosota comparison): summing each activity's own EAC landed
    within the same already-disclosed £73 BAC-rounding residual of P6's
    own reported root EAC (£6,124,384 vs £6,124,457), while the
    aggregate-BAC/aggregate-CPI approach was off by ~£177,876 — P6 itself
    sums leaf EACs to roll up, it doesn't recompute from a blended ratio.

    `ordered` must already be in the parent-before-children DFS order
    list_activities produces (_dfs_order) — walked here in *reverse*, which
    for that specific shape guarantees every descendant of a node (and, if
    itself a WBS summary, that node's own already-computed rollup) is
    visited before the node itself, standing in for a real post-order walk
    without a second recursive traversal."""
    # Keep unrounded additive amounts through intermediate WBS levels.
    # Otherwise each branch loses fractions of a penny before the root sums it.
    raw_bac = {a.id: a.bac for a in ordered}
    raw_baseline = {a.id: a.bl_budget for a in ordered}
    raw_forecasts = {
        field: {a.id: getattr(a, field) if getattr(a, field) is not None else a.bac for a in ordered}
        for field in ("eac", "etc")
    }
    for a in reversed(ordered):
        if a.activity_type != "wbs_summary":
            continue
        kids = children.get(a.id, [])
        present_bac = [raw_bac[k.id] for k in kids if raw_bac[k.id] is not None]
        raw_bac[a.id] = sum(present_bac, Decimal(0)) if present_bac else None
        bac = raw_bac[a.id].quantize(Decimal("0.01")) if raw_bac[a.id] is not None else None
        ac = _sum_if_any([k.ac for k in kids])
        pv = _sum_if_any([k.pv for k in kids])
        ev = _sum_if_any([k.ev for k in kids])
        rolled = rollup_evm_from_totals(bac, ac, pv, ev)
        # A leaf with no actuals yet deliberately leaves its own eac blank
        # (same "don't fake a number" rule _apply_computed's own `forecast`
        # field already follows for Cost Plan — see that field's header) —
        # falls back to that leaf's own bac here for the same reason
        # `forecast` does, so a not-yet-started activity's budget still
        # counts toward the rollup instead of silently vanishing from it
        # (it's already counted in the summed bac above; excluding it here
        # too would understate the rolled-up EAC for exactly the same
        # subtree that's still fully budgeted).
        for field, amounts in raw_forecasts.items():
            present = [amounts[k.id] for k in kids if amounts[k.id] is not None]
            amounts[a.id] = sum(present, Decimal(0)) if present else None
            rolled[field] = amounts[a.id].quantize(Decimal("0.01")) if amounts[a.id] is not None else None
        # bl_budget (2026-09-07, per Maro: "also capture column for BL
        # Budget") — genuinely additive like bac/ac/pv/ev above, not a
        # ratio, so a straight sum; a child with no captured baseline
        # simply doesn't contribute (_sum_if_any's own "None only if
        # every value is None" rule), same as bac's own summing.
        present_baseline = [raw_baseline[k.id] for k in kids if raw_baseline[k.id] is not None]
        raw_baseline[a.id] = sum(present_baseline, Decimal(0)) if present_baseline else None
        rolled["bl_budget"] = raw_baseline[a.id].quantize(Decimal("0.01")) if raw_baseline[a.id] is not None else None
        for field, value in rolled.items():
            setattr(a, field, value)


async def _require_live_schedule_period(db: AsyncSession, schedule_period_id: uuid.UUID) -> SchedulePeriod:
    period = await db.get(SchedulePeriod, schedule_period_id)
    if period is None:
        raise HTTPException(status_code=404, detail="Schedule period not found")
    if period.freeze_status != "live":
        raise HTTPException(
            status_code=422,
            detail=f"Schedule period '{period.period_label}' is {period.freeze_status}. Writes to frozen "
                   "schedule periods are not allowed.",
        )
    return period


async def _validate_calendar_in_project(db: AsyncSession, calendar_id: uuid.UUID, project_id: uuid.UUID) -> None:
    calendar = await db.get(Calendar, calendar_id)
    if calendar is None or calendar.project_id != project_id:
        raise HTTPException(status_code=404, detail="Calendar not found in this project")


async def _validate_animation_profile_in_project(
    db: AsyncSession, animation_profile_id: uuid.UUID, project_id: uuid.UUID
) -> None:
    profile = await db.get(AnimationProfile, animation_profile_id)
    if profile is None or profile.project_id != project_id:
        raise HTTPException(status_code=404, detail="Animation profile not found in this project")


def _activity_role(activity_type: str, parent_id: uuid.UUID | None, is_subproject_root: bool = False) -> str:
    """P (top-level WBS summary) | W (nested WBS summary) | T (task) | M (milestone)
    | SP (a nested WBS summary tagged as a sub-project's root) — the structural
    role an activity's code prefix should reflect (2026-07-04, per Maro's P/W/T/M
    scheme, e.g. "the overarching WBS summary top of the hierarchy can be
    P-0001"; SP added 2026-07-06 per docs/SUBPROJECT_FLOAT_PLAN.md §E). Only a
    nested WBS node can ever be a tagged root (enforced at tag time in
    app/services/schedule_subproject.py:_validate_root_wbs), so is_subproject_root
    only ever coincides with what would otherwise be "W", never "P" or "M"."""
    if is_milestone_type(activity_type):
        return "M"
    if is_subproject_root:
        return "SP"
    if activity_type == "wbs_summary":
        return "P" if parent_id is None else "W"
    return "T"


async def _next_role_code(db: AsyncSession, project_id: uuid.UUID, role: str) -> str:
    """Role-scoped numbering: each of P/W/T/M has its own independent sequence per
    project (2026-07-04, per Maro — "if there's another wbs with that exact code
    then of course W-0002", not sharing a counter with T-codes). Unlike the shared
    app/services/reference_codes.py:next_code() used by Risk/Cost/ICD (exactly one
    prefix per project), activities carry four different prefixes in the same
    table, so the max-lookup must also filter to this role's own prefix."""
    codes = await _next_role_codes_batch(db, project_id, role, 1)
    return codes[0]


async def _next_role_codes_batch(db: AsyncSession, project_id: uuid.UUID, role: str, count: int) -> list[str]:
    """Same numbering as _next_role_code, but for generating `count` codes at
    once (schedule_bulk_generate.py's own IFC-driven generation) — one
    aggregate query for the starting number per role, then a plain Python
    increment per row, instead of one aggregate query (plus the autoflush
    it forces on every SQLAlchemy select()) per activity being inserted."""
    if count <= 0:
        return []
    stmt = select(func.max(cast(func.split_part(Activity.code, "-", 2), Integer))).where(
        Activity.project_id == project_id,
        Activity.code.like(f"{role}-%"),
    )
    current_max = (await db.execute(stmt)).scalar()
    start_seq = (current_max or 0) + 1
    return [f"{role}-{seq:04d}" for seq in range(start_seq, start_seq + count)]


def _build_children_map(activities: list[Activity]) -> dict[uuid.UUID | None, list[Activity]]:
    children: dict[uuid.UUID | None, list[Activity]] = defaultdict(list)
    for a in activities:
        children[a.parent_id].append(a)
    for siblings in children.values():
        siblings.sort(key=lambda a: (a.sort_order if a.sort_order is not None else 1_000_000, a.created_at))
    return children


def _dfs_order(activities: list[Activity]) -> list[Activity]:
    """Flatten the outline into display order (parent, then its children, recursively)."""
    children = _build_children_map(activities)
    ordered: list[Activity] = []

    def visit(parent_id: uuid.UUID | None) -> None:
        for node in children.get(parent_id, []):
            ordered.append(node)
            visit(node.id)

    visit(None)
    return ordered


async def list_wbs_options(
    db: AsyncSession, project_id: uuid.UUID, schedule_period_id: uuid.UUID,
) -> list[Activity]:
    # Every ancestor of a summary is itself a summary. Fetch just these rows
    # and the fields needed to preserve the same outline order as the schedule.
    result = await db.execute(
        select(Activity).where(
            Activity.project_id == project_id,
            Activity.schedule_period_id == schedule_period_id,
            Activity.activity_type == "wbs_summary",
        ).options(load_only(
            Activity.id, Activity.code, Activity.task_name, Activity.wbs_path,
            Activity.activity_type, Activity.parent_id, Activity.sort_order,
            Activity.created_at,
        ))
    )
    return _dfs_order(list(result.scalars().all()))


async def list_activities(
    db: AsyncSession,
    project_id: uuid.UUID,
    schedule_period_id: uuid.UUID | None = None,
) -> list[Activity]:
    q = select(Activity).where(Activity.project_id == project_id)
    if schedule_period_id is not None:
        q = q.where(Activity.schedule_period_id == schedule_period_id)
    result = await db.execute(q)
    activities = list(result.scalars().all())
    # Returned in outline order (parent immediately followed by its subtree) so the
    # frontend's data grid / Gantt rows line up with the WBS without re-deriving the
    # tree client-side — see docs/SCHEDULING_MODULE_PLAN.md Phase 2.
    # Only the list sent to the schedule and simulator needs render visibility.
    # Read the project's sparse exclusions in one query, including older schedules.
    hidden_ids = set(await db.scalars(
        select(UserDefinedFieldValue.record_id).join(UserDefinedFieldDefinition).where(
            UserDefinedFieldDefinition.project_id == project_id,
            UserDefinedFieldDefinition.data_type == VIEWABLE_4D_TYPE,
            UserDefinedFieldValue.value_text == "No",
        )
    ))
    for activity in activities:
        activity.viewable_4d = activity.id not in hidden_ids
    ordered = _dfs_order(activities)
    await _attach_evm_fields(db, ordered)
    _rollup_wbs_evm_fields(ordered, _build_children_map(activities))
    return ordered


async def list_code_history(db: AsyncSession, activity_id: uuid.UUID) -> list[ActivityCodeHistory]:
    result = await db.execute(
        select(ActivityCodeHistory)
        .where(ActivityCodeHistory.activity_id == activity_id)
        .order_by(ActivityCodeHistory.created_at.desc())
    )
    return list(result.scalars().all())


async def get_activity(db: AsyncSession, activity_id: uuid.UUID, *, include_evm: bool = True) -> Activity:
    activity = await db.get(Activity, activity_id)
    if activity is None:
        raise HTTPException(status_code=404, detail="Activity not found")
    if include_evm:
        await _attach_evm_fields(db, [activity])
    return activity


async def update_activity_actuals(db: AsyncSession, activity_id: uuid.UUID, actuals: Decimal | None) -> Activity:
    activity = await get_activity(db, activity_id)
    await _require_live_schedule_period(db, activity.schedule_period_id)
    await cost_sync.sync_activity_actuals(db, activity_id, actuals)
    await _attach_evm_fields(db, [activity])
    return activity



def _derive_activity_status(
    activity_type: str,
    pct_complete: Decimal | None,
    suspend_date: datetime | None,
    resume_date: datetime | None,
    actual_start: datetime | None,
) -> ActivityStatus:
    """Same 4-state classification the frontend's own activityStatus() (now
    only used for WBS summary rollup display) used before `status` became a
    real column — kept here purely for _recompute_hierarchy's own rollup
    below, which has no single stored status of its own to defer to (a WBS
    summary's status is computed from its children's rolled-up numbers, same
    as its pct_complete)."""
    pct = pct_complete if pct_complete is not None else Decimal(0)
    if is_milestone_type(activity_type):
        # actual_start alone (not just pct >= 100) also marks a milestone
        # completed (2026-09-04, per Maro — real P6 comparison: a P6 Start
        # Milestone that's genuinely already occurred still reports
        # PercentComplete=0, signalling completion purely via
        # ActualStartDate/ActualFinishDate being set — confirmed against a
        # real file's own "Building Pad Delivered by Owner", ActualStartDate
        # = ActualFinishDate = its real 2010 date, PercentComplete = 0.
        # pct-only detection left every such milestone "planned" at import,
        # which then meant recompute_schedule's own "already progressed,
        # keep its real position" branch never fired for it either — it got
        # rescheduled forward to the data date as if not yet started at all.
        return "completed" if pct >= 100 or actual_start is not None else "planned"
    if pct >= 100:
        return "completed"
    if suspend_date is not None and resume_date is None:
        return "suspended"
    if pct > 0 or actual_start is not None:
        return "in_progress"
    return "planned"


def _apply_status_change(activity: Activity, target: ActivityStatus, now: datetime) -> None:
    """Translates a Status pick into the real fields it drives (2026-09-03,
    per Maro's own worked spec) — the single, authoritative place this state
    machine lives, so every entry point (this grid, a future bulk edit, a P6
    import, an API caller) gets identical behaviour, not just whichever
    frontend happened to build the dropdown first.

    Regressing away from Completed gets the exact same full reset as going
    back to Planned — either way it's discarding a real recorded completion,
    not just relabelling it. The confirm-before-doing-this warning is a
    frontend UX concern (PoePanel/Scheduling.tsx's own confirmWithDontAsk),
    not re-litigated here — this function trusts the caller already asked.
    """
    current = _derive_activity_status(
        activity.activity_type, activity.pct_complete, activity.suspend_date, activity.resume_date, activity.actual_start,
    )
    if target == current:
        return
    if target == "planned" or current == "completed":
        activity.pct_complete = Decimal(0)
        activity.suspend_date = None
        activity.resume_date = None
        activity.actual_start = None
        activity.actual_finish = None
        if target == "suspended":
            activity.suspend_date = now
        elif target == "in_progress":
            activity.actual_start = now
        elif target == "completed":
            activity.pct_complete = Decimal(100)
            activity.actual_start = now
            activity.actual_finish = now
    elif target == "suspended":
        activity.suspend_date = now
        activity.resume_date = None
    elif target == "in_progress":
        if activity.actual_start is None:
            activity.actual_start = now
        if current == "suspended":
            activity.resume_date = now
    else:  # target == "completed", current not already "completed"
        activity.pct_complete = Decimal(100)
        activity.actual_finish = now
        if activity.actual_start is None:
            activity.actual_start = now
    activity.status = target


def _finish_variance_days(activity: Activity) -> int | None:
    if activity.finish is None or activity.bl_finish is None:
        return None
    return (activity.finish - activity.bl_finish).days


def _apply_computed_fields(activity: Activity) -> None:
    """Recompute the fields that are never accepted directly from clients.

    Per PMBOK7 / Rita Mulcahy Ch. 8 ("Schedule"): variance is finish vs. the
    captured baseline finish — meaningless (and left null) until a baseline
    actually exists (Phase 6). total_float_hours/free_float_hours/is_critical are
    outputs of the Critical Path Method's forward/backward pass
    (app/services/scheduling_cpm.py), not opinions a user types in — same class
    of bug already fixed for Risk's EMV and Cost's CPI/SPI. Set to null here as
    this activity's starting state; scheduling_cpm.recompute_schedule (called
    right after this, in create/update/delete_activity) overwrites them
    moments later for real CPM participants — wbs_summary rows genuinely keep
    them null, they're outside the CPM network.
    """
    activity.variance_days = _finish_variance_days(activity)
    activity.total_float_hours = None
    activity.free_float_hours = None
    activity.is_critical = None
    # Remaining Duration is derived, never typed in (Session 16 fix, per Maro):
    # duration x (1 - pct_complete/100) — e.g. 20 days at 10% complete leaves 18
    # days remaining. pct_complete defaults to 0 (not yet assessed = nothing done
    # yet), matching how the UI already shows "0%" for an unset pct_complete.
    activity.remaining_duration_hours = (
        activity.duration_hours * (Decimal(100) - (activity.pct_complete or Decimal(0))) / Decimal(100)
        if activity.duration_hours is not None
        else None
    )


def _validate_no_cycle(
    by_id: dict[uuid.UUID, Activity], activity_id: uuid.UUID | None, new_parent_id: uuid.UUID
) -> None:
    cursor: uuid.UUID | None = new_parent_id
    seen: set[uuid.UUID] = set()
    while cursor is not None:
        if cursor == activity_id:
            raise HTTPException(status_code=422, detail="Cannot set parent: would create a cycle in the WBS")
        if cursor in seen:
            break  # already-inconsistent data — don't loop forever
        seen.add(cursor)
        parent = by_id.get(cursor)
        cursor = parent.parent_id if parent else None


async def _recompute_hierarchy(db: AsyncSession, schedule_period_id: uuid.UUID) -> None:
    """Re-derive activity_type/wbs_path/rollups for the whole schedule period's outline.

    Runs after every create/update/delete that could touch the tree — cheap at
    expected schedule sizes (hundreds to low thousands of activities) and far
    simpler than tracking exactly which subtree changed. Per Maro's confirmed
    MS-Project-style decision: any row becomes a WBS Summary automatically as
    soon as something is indented under it, and reverts to a task when it no
    longer has children (docs/SCHEDULING_MODULE_PLAN.md Phase 2).
    """
    result = await db.execute(select(Activity).where(Activity.schedule_period_id == schedule_period_id))
    activities = list(result.scalars().all())

    # Built once, up front, before anything below starts mutating these rows —
    # used later so a WBS summary's own Duration is expressed in the same
    # "working days" unit its children's own duration_days already is
    # (duration_hours / the resolved calendar's net hours/day), rather than a
    # raw calendar-day span between its rolled-up start/finish (the two land
    # on wildly different numbers the moment the span crosses a weekend —
    # 2026-07-06, found by Maro: a WBS summary showing Duration 239 against
    # its one child's own 171, despite matching Start/Finish). Deliberately
    # queried here, before any mutation, not lazily right before first use:
    # this function's own `db.is_modified(a)` dirty-check at the very end only
    # works because nothing in between issues a fresh `db.execute()` — that
    # would autoflush every pending change made so far, clearing SQLAlchemy's
    # dirty-tracking before the final check ever runs, leaving those rows'
    # server-computed `updated_at` expired and never refreshed (same
    # MissingGreenlet class documented at this function's own dirty_ids
    # capture below).
    calendar_lookup = await scheduling_cpm._build_calendar_lookup(db, activities[0].project_id) if activities else None

    # Pin the reserved Archive container to always sort last among top-level
    # activities (2026-07-04, per Maro) — self-correcting on every pass, since
    # a newly-created top-level activity would otherwise land after it (its
    # sort_order is just "current max + 1", and the container had been that
    # max). Done before _build_children_map below so this same pass's
    # wbs_path/ordering already reflects the correction, not just the next one.
    container = next((a for a in activities if a.is_archive_container), None)
    if container is not None:
        top_level_siblings = [a for a in activities if a.parent_id is None and not a.is_archive_container]
        max_sort = max((s.sort_order or 0) for s in top_level_siblings) if top_level_siblings else -1
        if (container.sort_order or 0) <= max_sort:
            container.sort_order = max_sort + 1

    children = _build_children_map(activities)

    for a in activities:
        if a.is_archive_container:
            # Always styled as a WBS summary, regardless of how many archived
            # activities currently sit under it (even zero, momentarily).
            a.activity_type = "wbs_summary"
            continue
        has_children = bool(children.get(a.id))
        if has_children and a.activity_type != "wbs_summary":
            a.activity_type = "wbs_summary"
        elif not has_children and a.activity_type == "wbs_summary":
            a.activity_type = "task"

    # Every activity currently tagged as some sub-project's root, across the
    # whole project (docs/SUBPROJECT_FLOAT_PLAN.md §E) — almost always empty,
    # same "no cost for a project not using this feature" property as the CPM
    # engine's own equivalent lookup in scheduling_cpm.py.
    subproject_root_ids: set[uuid.UUID] = set()
    if activities:
        sp_result = await db.execute(
            select(ScheduleSubproject.root_wbs_id).where(ScheduleSubproject.project_id == activities[0].project_id)
        )
        subproject_root_ids = set(sp_result.scalars().all())

    # Role-based code prefix (P/W/T/M/SP, 2026-07-04 per Maro, SP added
    # 2026-07-06) — reassign + log history for any activity whose *structural
    # role* changed in this pass (promoted to WBS, demoted to task, a WBS
    # moving in/out of top-level, or tagged/untagged as a sub-project root).
    # Compared against the stored wbs_role, not the code string itself, since
    # code is also manually editable — see app/models/activity.py's wbs_role
    # field docstring for why that distinction matters. The reserved Archive
    # container keeps its fixed code/role forever; an archived activity's code
    # is likewise frozen at whatever it was the moment it was archived — being
    # reparented under the container would otherwise look exactly like a real
    # promote/demote to this loop and get needlessly renumbered. A tagged
    # sub-project's root is frozen the same way once assigned — untagging
    # doesn't revert it back to a fresh W-#### here; that's logged explicitly,
    # at the moment it happens, in app/services/schedule_subproject.py instead
    # (§E: "the code freezes on untagging, like Archive").
    for a in activities:
        if a.is_archive_container or a.is_archived or a.wbs_role == "SP":
            continue
        new_role = _activity_role(a.activity_type, a.parent_id, a.id in subproject_root_ids)
        if new_role == a.wbs_role:
            continue
        old_code = a.code
        a.code = await _next_role_code(db, a.project_id, new_role)
        if new_role == "SP":
            reason = "tagged_subproject"
        elif new_role == "M" or a.wbs_role == "M":
            reason = "manual_edit"  # only an explicit activity_type edit can involve M
        elif a.wbs_role == "T" and new_role in ("P", "W"):
            reason = "promoted_to_wbs"
        elif a.wbs_role in ("P", "W") and new_role == "T":
            reason = "demoted_to_task"
        else:
            reason = "wbs_reparented"  # still a WBS summary, but P<->W (top-level status changed)
        db.add(ActivityCodeHistory(activity_id=a.id, old_code=old_code, new_code=a.code, reason=reason))
        a.wbs_role = new_role

    def assign_codes(parent_id: uuid.UUID | None, prefix: str) -> None:
        for i, child in enumerate(children.get(parent_id, []), start=1):
            code = str(i) if not prefix else f"{prefix}.{i}"
            child.wbs_path = code
            assign_codes(child.id, code)

    assign_codes(None, "")

    # Post-order: every descendant is fully resolved (recursing first) before
    # a node reads its own children's start/finish/pct_complete — the
    # aggregation used to run as a separate flat loop over `activities` in
    # plain DB-query order, which happened to work for a single level of WBS
    # nesting (a task's dates are already real by the time its one parent is
    # reached) but silently read a *stale* pre-pass value whenever a WBS
    # summary's own children were themselves WBS summaries not yet
    # (re)computed later in that same flat pass — e.g. a root WBS wrapping
    # several storey WBS summaries, each wrapping task-level activities
    # (2026-07-13, per Maro: a bulk-generated root activity's own rolled-up
    # dates looked completely disconnected from its storeys' real range).
    # This recursive walk (the empty skeleton it replaces was seemingly an
    # earlier, abandoned attempt at exactly this — `by_id` below was already
    # sitting there unused) is correct for any nesting depth, since a
    # parent's aggregation always runs strictly after all of its
    # descendants', regardless of the order `activities` came back from the
    # DB in.
    by_id = {a.id: a for a in activities}

    def rollup(node_id: uuid.UUID) -> None:
        for child in children.get(node_id, []):
            rollup(child.id)
        node = by_id[node_id]
        if node.activity_type != "wbs_summary":
            return
        kids = children.get(node_id, [])
        starts = [k.start for k in kids if k.start is not None]
        finishes = [k.finish for k in kids if k.finish is not None]
        node.start = min(starts) if starts else None
        node.finish = max(finishes) if finishes else None
        baseline_starts = [k.bl_start for k in kids if k.bl_start is not None]
        baseline_finishes = [k.bl_finish for k in kids if k.bl_finish is not None]
        node.bl_start = min(baseline_starts) if baseline_starts else None
        node.bl_finish = max(baseline_finishes) if baseline_finishes else None
        node.variance_days = _finish_variance_days(node)

        if node.start is not None and node.finish is not None and calendar_lookup is not None:
            calendar = calendar_lookup.resolve(node)
            hours_per_day = calendar_lookup.hours_per_day(calendar)
            working_hours = calendar_lookup.working_hours_between(calendar, node.start, node.finish)
            node.duration_days = (working_hours / hours_per_day).quantize(Decimal("0.01")) if hours_per_day > 0 else None
        else:
            node.duration_days = None
        weighted = [(k.pct_complete, k.duration_hours or 0) for k in kids if k.pct_complete is not None]
        total_weight = sum(w for _, w in weighted)
        if weighted and total_weight > 0:
            node.pct_complete = sum(Decimal(str(p)) * w for p, w in weighted) / Decimal(total_weight)
        elif weighted:
            node.pct_complete = sum(Decimal(str(p)) for p, _ in weighted) / len(weighted)
        else:
            node.pct_complete = None
        # Status rolls up the same way pct_complete just did — a WBS/Project
        # summary's own status is never independently set (locked in
        # update_activity), it's a plain reflection of its own just-computed
        # rollup percentage, same as duration/dates above.
        node.status = _derive_activity_status(node.activity_type, node.pct_complete, None, None, None)
        _apply_computed_fields(node)

    for root in children.get(None, []):
        rollup(root.id)

    # Refresh only the rows this pass actually modified — captured as a set of
    # ids *before* commit, since committing clears SQLAlchemy's dirty-tracking.
    # Without refreshing a changed row, it keeps a server-computed column
    # (updated_at's onupdate=func.now()) expired in the session's identity map;
    # the next unrelated read of that same object in the same session — a later
    # request sharing this session, e.g. in tests — raises MissingGreenlet
    # trying to lazily refresh it outside an awaited context. Real request
    # handling gets a fresh session per call (app/database.py:get_db), so this
    # is latent rather than a request-facing bug today — but refreshing *every*
    # activity in the period regardless of whether it changed was a genuine,
    # measured performance bug: one extra DB round trip per activity, on every
    # single create/update/delete, even when only one row actually changed
    # (found at ~140-activity schedule scale, 2026-07-04 per Maro).
    dirty_ids = {a.id for a in activities if db.is_modified(a)}
    await db.commit()
    await refresh_changed_activities(db, dirty_ids)


def _parent_filter(parent_id: uuid.UUID | None):
    return Activity.parent_id.is_(None) if parent_id is None else Activity.parent_id == parent_id


async def _next_sibling_sort_order(
    db: AsyncSession, schedule_period_id: uuid.UUID, parent_id: uuid.UUID | None, exclude_id: uuid.UUID | None = None
) -> int:
    q = select(Activity).where(Activity.schedule_period_id == schedule_period_id, _parent_filter(parent_id))
    if exclude_id is not None:
        q = q.where(Activity.id != exclude_id)
    siblings = list((await db.execute(q)).scalars().all())
    return max((s.sort_order or 0) for s in siblings) + 1 if siblings else 0


async def _next_sibling_sort_order_after(
    db: AsyncSession, schedule_period_id: uuid.UUID, parent_id: uuid.UUID | None, after_id: uuid.UUID,
) -> int:
    """Same self-healing renumber-then-insert approach as move_activity: normalises
    every current sibling to sequential 0..n-1 sort_order, then makes room for a
    new activity to land immediately after `after_id` rather than appended at the
    end (2026-07-04, per Maro — Duplicate should place the copy right next to its
    source, not wherever the group's current end happens to be, e.g. past the
    reserved Archive container)."""
    q = select(Activity).where(Activity.schedule_period_id == schedule_period_id, _parent_filter(parent_id))
    siblings = list((await db.execute(q)).scalars().all())
    siblings.sort(key=lambda a: (a.sort_order if a.sort_order is not None else 1_000_000, a.created_at))
    for index, sibling in enumerate(siblings):
        sibling.sort_order = index

    after_index = next((i for i, s in enumerate(siblings) if s.id == after_id), len(siblings) - 1)
    insert_at = after_index + 1
    for sibling in siblings[insert_at:]:
        sibling.sort_order += 1
    return insert_at


async def move_activity(db: AsyncSession, activity_id: uuid.UUID, direction: Literal["up", "down", "before", "after", "inside"], target_id: uuid.UUID | None = None) -> Activity:
    """Move before/after a row or inside a WBS, preserving IDs and subtrees.

    Validate the destination and cycles before writing. Recompute CPM only
    when the parent changes; ordinary sibling ordering does not affect dates.
    """
    activity = await get_activity(db, activity_id)
    await _require_live_schedule_period(db, activity.schedule_period_id)

    if activity.is_archived or activity.is_archive_container:
        raise HTTPException(status_code=422, detail="Archived rows cannot be moved here.")
    result = await db.execute(select(Activity).where(Activity.schedule_period_id == activity.schedule_period_id))
    rows = list(result.scalars().all())
    by_id = {row.id: row for row in rows}
    old_parent = activity.parent_id
    target = None
    if direction in ("before", "after", "inside"):
        target = by_id.get(target_id)
        if target is None or target.id == activity.id or target.is_archived or target.is_archive_container:
            raise HTTPException(status_code=422, detail="Choose another live row in this schedule.")
        new_parent = target.id if direction == "inside" else target.parent_id
        if new_parent is not None:
            _validate_no_cycle(by_id, activity.id, new_parent)
        activity.parent_id = new_parent
    siblings = [row for row in rows if row.parent_id == activity.parent_id and row.id != activity.id]
    siblings.sort(key=lambda a: (a.sort_order if a.sort_order is not None else 1_000_000, a.created_at))
    if direction == "inside":
        siblings.append(activity)
    elif direction in ("before", "after"):
        siblings.insert(siblings.index(target) + (1 if direction == "after" else 0), activity)
    else:
        siblings.append(activity)
        siblings.sort(key=lambda a: (a.sort_order if a.sort_order is not None else 1_000_000, a.created_at))
        current_index = siblings.index(activity)
        target_index = current_index - 1 if direction == "up" else current_index + 1
        if 0 <= target_index < len(siblings):
            siblings[current_index], siblings[target_index] = siblings[target_index], siblings[current_index]
    for index, sibling in enumerate(siblings):
        sibling.sort_order = index
    await db.commit()
    await _recompute_hierarchy(db, activity.schedule_period_id)
    if old_parent != activity.parent_id:
        await scheduling_cpm.recompute_schedule(db, activity.schedule_period_id)
        await _recompute_hierarchy(db, activity.schedule_period_id)
    await _attach_evm_fields(db, [activity])
    return activity


async def create_activity(db: AsyncSession, data: ActivityCreate) -> Activity:
    period = await _require_live_schedule_period(db, data.schedule_period_id)

    if data.parent_id is not None:
        parent = await db.get(Activity, data.parent_id)
        if parent is None or parent.schedule_period_id != data.schedule_period_id:
            raise HTTPException(status_code=404, detail="Parent activity not found in this schedule period")

    if data.calendar_id is not None:
        await _validate_calendar_in_project(db, data.calendar_id, data.project_id)

    if data.animation_profile_id is not None:
        await _validate_animation_profile_in_project(db, data.animation_profile_id, data.project_id)

    if data.insert_after_id is not None:
        after = await db.get(Activity, data.insert_after_id)
        if after is None or after.schedule_period_id != data.schedule_period_id or after.parent_id != data.parent_id:
            raise HTTPException(status_code=404, detail="insert_after_id activity not found among these siblings")
        next_sort_order = await _next_sibling_sort_order_after(
            db, data.schedule_period_id, data.parent_id, data.insert_after_id
        )
    else:
        next_sort_order = await _next_sibling_sort_order(db, data.schedule_period_id, data.parent_id)
    # A brand-new activity has zero children, so a "wbs_summary" request would be
    # reverted to "task" the moment _recompute_hierarchy runs right after this —
    # anticipate that here so the code/role are right immediately, rather than
    # generating a WBS-role code that gets renumbered away again a moment later.
    effective_type = "task" if data.activity_type == "wbs_summary" else data.activity_type
    role = _activity_role(effective_type, data.parent_id)
    code = await _next_role_code(db, data.project_id, role)
    activity = Activity(
        **data.model_dump(exclude={"insert_after_id"}), code=code, wbs_role=role, sort_order=next_sort_order,
        schedule_variant_id=period.schedule_variant_id,
    )
    _apply_computed_fields(activity)
    db.add(activity)
    await db.commit()
    await db.refresh(activity)

    await _recompute_hierarchy(db, data.schedule_period_id)
    await scheduling_cpm.recompute_schedule(db, data.schedule_period_id)
    # Second pass, deliberately: the first _recompute_hierarchy above needs to
    # run *before* CPM so a promoted/demoted activity_type is already correct
    # when CPM decides who's a real participant (app/services/scheduling_cpm.py:
    # _cpm_participants) — but that means any WBS summary's own rolled-up
    # start/finish/duration_days was computed from its children's *previous*
    # dates, one edit behind the very CPM pass that just ran. Re-running the
    # (idempotent, no-op if nothing changed) rollup now is what
    # activity_relationship.py's own _recompute_period already does correctly
    # (CPM then hierarchy) — this makes create/update/archive/delete match
    # that same guarantee instead of only "self-healing" on some later,
    # unrelated edit (2026-07-06, found by Maro: a WBS summary's Start/Finish
    # matching its child only after something else had already re-triggered a
    # recompute).
    await _recompute_hierarchy(db, data.schedule_period_id)
    await _attach_evm_fields(db, [activity])
    return activity


async def update_activity(
    db: AsyncSession, activity_id: uuid.UUID, data: ActivityUpdate
) -> Activity:
    # Every successful path attaches EVM to the final state. Skip the
    # duplicate calendar, baseline and cost lookups before the edit.
    activity = await get_activity(db, activity_id, include_evm=False)
    await _require_live_schedule_period(db, activity.schedule_period_id)
    if activity.is_archive_container:
        raise HTTPException(status_code=422, detail="The Archived container can't be edited directly")

    updates = data.model_dump(exclude_unset=True)
    old_code = activity.code
    amend_relationships = updates.pop("amend_relationships", False)

    # Forms may echo unchanged schedule fields. A label/review edit cannot
    # affect the network: do not run two hierarchy passes and CPM for it.
    changed = {key: value for key, value in updates.items()
               if key == "finish" or value != getattr(activity, key)}
    if set(changed) <= {"task_name", "commentary", "last_reviewed_date"}:
        for key, value in changed.items():
            setattr(activity, key, value)
        if "commentary" in changed and activity.p6_data:
            activity.p6_data = {k: v for k, v in activity.p6_data.items() if k != "Notes"}
        if changed:
            # Refresh local variance without clearing float and critical
            # flags. Those fields would require a full CPM pass to restore.
            activity.variance_days = _finish_variance_days(activity)
            await db.commit()
            await db.refresh(activity)
        await _attach_evm_fields(db, [activity])
        return activity

    # A rendering profile cannot change schedule dates, hierarchy or costs.
    # Bulk profile edits must not run competing full-period CPM passes.
    if set(updates) == {"animation_profile_id"}:
        profile_id = updates["animation_profile_id"]
        if profile_id is not None:
            await _validate_animation_profile_in_project(db, profile_id, activity.project_id)
        activity.animation_profile_id = profile_id
        await db.commit()
        # SQL onupdate fields (updated_at) expire even with expire_on_commit=False.
        # Load them before FastAPI serializes the response, otherwise an async
        # lazy load can fail after the profile has already been saved.
        await db.refresh(activity)
        await _attach_evm_fields(db, [activity])
        return activity

    # Changing activity_type to (or between) start_milestone/finish_milestone
    # can leave existing *incoming* relationships invalid — e.g. a Finish
    # Milestone's FS predecessor no longer makes sense once it becomes a
    # Start Milestone, which only SS/SF can meaningfully drive (2026-07-07,
    # per Maro: warn, then amend on confirmation, rather than silently
    # leaving stale/nonsensical relationship types in place). Checked before
    # the type is actually applied below, using the *new* type from the
    # incoming request.
    relationships_to_amend: list[ActivityRelationship] = []
    if "activity_type" in updates and updates["activity_type"] != activity.activity_type:
        valid = valid_relationship_types_for_successor(updates["activity_type"])
        if valid is not None:
            rel_result = await db.execute(
                select(ActivityRelationship).where(ActivityRelationship.successor_id == activity.id)
            )
            conflicting = [r for r in rel_result.scalars().all() if r.relationship_type not in valid]
            if conflicting:
                if not amend_relationships:
                    kind = "Start Milestone" if updates["activity_type"] == "start_milestone" else "Finish Milestone"
                    pred_ids = [r.predecessor_id for r in conflicting]
                    preds_result = await db.execute(select(Activity).where(Activity.id.in_(pred_ids)))
                    preds_by_id = {p.id: p for p in preds_result.scalars().all()}
                    changes = ", ".join(
                        f"{preds_by_id[r.predecessor_id].code if r.predecessor_id in preds_by_id else '?'} "
                        f"({r.relationship_type} → {amended_relationship_type(r.relationship_type, updates['activity_type'])})"
                        for r in conflicting
                    )
                    raise HTTPException(
                        status_code=409,
                        detail=f"Changing '{activity.task_name}' to a {kind} would leave {len(conflicting)} "
                               f"incoming relationship(s) invalid — only {' or '.join(valid)} relationships can "
                               f"target a {kind}: {changes}. Resubmit with amend_relationships=true to fix them "
                               f"automatically.",
                    )
                relationships_to_amend = conflicting

    # A WBS/Project summary row's sequencing/progress is a rollup from its own
    # children (_recompute_hierarchy below) — none of these can be manually set
    # while it still has children, only once it's auto-demoted back to a plain
    # task (2026-07-06, per Maro: "I shouldn't be able to input a duration
    # because it computes the duration ... unless it's been demoted to a
    # regular task"). Checked against the activity's state *before* this
    # update — parent_id only ever changes something's relationship to its own
    # parent, never its children, so there's no way to sneak a demotion and a
    # locked-field edit through in the same request.
    if activity.activity_type == "wbs_summary":
        locked = {
            "duration_hours": "Duration", "finish": "Finish", "pct_complete": "% Complete",
            "status": "Status",
            "constraint_type": "Constraint Type", "constraint_date": "Constraint Date", "calendar_id": "Calendar",
        }
        attempted = [label for field, label in locked.items() if field in updates]
        # activity_type is checked by value, not presence — the form always
        # echoes the current type back on every save (name/commentary edits
        # included), and that harmless no-op shouldn't be rejected. A real
        # attempted change away from wbs_summary would be a no-op anyway
        # (_recompute_hierarchy below restores it while children remain), so
        # this is about a clear error over a silently-ignored one, same as
        # the other locked fields (2026-07-06, per Maro).
        if "activity_type" in updates and updates["activity_type"] != "wbs_summary":
            attempted.append("Type")
        if attempted:
            raise HTTPException(
                status_code=422,
                detail=f"{', '.join(attempted)} can't be set directly on a WBS/Project summary row — these are "
                       "computed from its children. Remove or outdent its children to edit them directly.",
            )

    if "code" in updates and updates["code"] is not None:
        new_code = updates["code"]
        existing = await db.execute(
            select(Activity).where(
                Activity.project_id == activity.project_id,
                Activity.code == new_code,
                Activity.id != activity.id,
            )
        )
        if existing.scalar_one_or_none() is not None:
            raise HTTPException(
                status_code=422, detail=f"Code '{new_code}' is already in use — enter a unique code instead."
            )

    if "finish" in updates:
        target_finish = updates.pop("finish")
        if target_finish is not None:
            updates["duration_hours"] = await scheduling_cpm.compute_duration_for_finish(db, activity, target_finish)

    if "parent_id" in updates and updates["parent_id"] is not None:
        result = await db.execute(select(Activity).where(Activity.schedule_period_id == activity.schedule_period_id))
        by_id = {a.id: a for a in result.scalars().all()}
        _validate_no_cycle(by_id, activity_id, updates["parent_id"])
        if updates["parent_id"] not in by_id:
            raise HTTPException(status_code=404, detail="Parent activity not found in this schedule period")
        if by_id[updates["parent_id"]].is_archive_container:
            raise HTTPException(
                status_code=422,
                detail="Can't indent an activity under the Archived container directly — use Archive instead",
            )

    if updates.get("calendar_id") is not None:
        await _validate_calendar_in_project(db, updates["calendar_id"], activity.project_id)

    if updates.get("animation_profile_id") is not None:
        await _validate_animation_profile_in_project(db, updates["animation_profile_id"], activity.project_id)

    # Status is a shortcut onto real fields, not a plain column write
    # (2026-09-03) — see _apply_status_change's own header. Popped out of
    # `updates` since it's applied via that function instead of the generic
    # setattr loop below, which would just overwrite activity.status without
    # touching the fields the picked status actually implies.
    if "status" in updates:
        target = updates.pop("status")
        if target is None:
            raise HTTPException(status_code=422, detail="status can't be cleared — pick one of Planned/In Progress/Suspended/Completed")
        effective_type = updates.get("activity_type", activity.activity_type)
        if target in ("suspended", "in_progress") and is_milestone_type(effective_type):
            raise HTTPException(
                status_code=422,
                detail="Milestones can only be Planned or Completed — they have zero duration, so there's no "
                       "meaningful 'suspended' or 'in progress' state.",
            )
        # Naive, not datetime.now(timezone.utc) — suspend_date/resume_date/
        # actual_start/actual_finish are plain DateTime columns (no
        # timezone=True, see the model), same as every other manually-
        # entered date on this table; comparing an aware value against them
        # elsewhere (e.g. _validate_suspend_resume) raises TypeError.
        _apply_status_change(activity, target, datetime.now())
    # Editing % Complete directly (not via Status) still auto-advances a
    # Planned activity to In Progress on its own (2026-09-03, per Maro:
    # "ofcourse if i go straight to putting in %complete to a planned
    # activity, it becomes in progress") — forward-only, and only from
    # Planned specifically (his own words); doesn't touch any other status,
    # and never auto-completes at 100% this way (Completed has its own
    # actual_finish side effect that a bare % Complete edit shouldn't imply
    # on its own — go through Status for that).
    elif "pct_complete" in updates and updates["pct_complete"] is not None and activity.status == "planned" \
            and updates["pct_complete"] > 0:
        activity.status = "in_progress"
        if activity.actual_start is None:
            activity.actual_start = datetime.now()

    # Native edits supersede imported P6 values without discarding stable
    # identity or unrelated precision-preserving source fields.
    if activity.p6_data:
        source = dict(activity.p6_data)
        invalidated = set()
        if "pct_complete" in updates or "status" in updates:
            invalidated.update({"PhysicalPercentComplete", "PercentComplete", "ScopePercentComplete"})
        if "activity_type" in updates:
            invalidated.add("Type")
        if "commentary" in updates:
            invalidated.add("Notes")
        if "suspend_date" in updates:
            invalidated.add("SuspendDate")
        if "resume_date" in updates:
            invalidated.add("ResumeDate")
        for key in invalidated:
            source.pop(key, None)
        activity.p6_data = source

    parent_changed = "parent_id" in updates and updates["parent_id"] != activity.parent_id
    for field, value in updates.items():
        setattr(activity, field, value)
    if parent_changed:
        activity.sort_order = await _next_sibling_sort_order(
            db, activity.schedule_period_id, activity.parent_id, exclude_id=activity.id
        )
    for r in relationships_to_amend:
        r.relationship_type = amended_relationship_type(r.relationship_type, activity.activity_type)

    # A manual code rename (inline editing) is a deliberate human choice, distinct
    # from the automatic promote/demote renumbering _recompute_hierarchy does below
    # — logged the same way so the audit trail covers both (2026-07-04, per Maro).
    if "code" in updates and updates["code"] is not None and updates["code"] != old_code:
        db.add(ActivityCodeHistory(
            activity_id=activity.id, old_code=old_code, new_code=updates["code"], reason="manual_edit",
        ))

    # ActivityUpdate can't run this as a schema-level validator (a partial PATCH can't
    # tell "field not sent" from "explicitly cleared to null"), so it's checked here
    # against the activity's final, fully-resolved state instead.
    try:
        _validate_constraint(activity.constraint_type, activity.constraint_date)
        _validate_suspend_resume(activity.suspend_date, activity.resume_date)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    _apply_computed_fields(activity)
    await db.commit()

    await _recompute_hierarchy(db, activity.schedule_period_id)
    await scheduling_cpm.recompute_schedule(db, activity.schedule_period_id)
    # See create_activity's own comment on this same second call — rolls up
    # any WBS summary ancestor's start/finish/duration_days from the dates
    # CPM just (re)computed above, rather than leaving them one edit stale.
    await _recompute_hierarchy(db, activity.schedule_period_id)
    if "pct_complete" in updates:
        await cost_sync.sync_cost_element_pct_complete(db, activity)
    await _attach_evm_fields(db, [activity])
    return activity


async def _subtree_ids(db: AsyncSession, schedule_period_id: uuid.UUID, root_id: uuid.UUID) -> set[uuid.UUID]:
    result = await db.execute(select(Activity).where(Activity.schedule_period_id == schedule_period_id))
    children = _build_children_map(list(result.scalars().all()))
    ids: set[uuid.UUID] = {root_id}

    def visit(node_id: uuid.UUID) -> None:
        for child in children.get(node_id, []):
            ids.add(child.id)
            visit(child.id)

    visit(root_id)
    return ids


async def _has_baseline_history(db: AsyncSession, activity_ids: set[uuid.UUID]) -> bool:
    result = await db.execute(
        select(ScheduleBaselineActivity.id)
        .where(ScheduleBaselineActivity.activity_id.in_(activity_ids))
        .limit(1)
    )
    return result.scalar_one_or_none() is not None


async def _get_or_create_archive_container(db: AsyncSession, schedule_period_id: uuid.UUID) -> Activity:
    """The one reserved "Archived" WBS per schedule period that archived activities
    get reparented under (2026-07-04, per Maro) — lazily created the first time
    anything in that schedule period is archived. Its own code uses a fifth,
    reserved role ("A") via the same per-project _next_role_code sequence
    everything else uses, rather than a bare fixed string — avoids any risk of
    colliding with a real P/W/T/M code, and sidesteps needing this container to
    be unique per *project* if a project ever has more than one schedule
    period (which it now always does, one per variant — docs/SCHEDULE_VARIANTS_PLAN.md)."""
    result = await db.execute(
        select(Activity).where(
            Activity.schedule_period_id == schedule_period_id, Activity.is_archive_container.is_(True)
        )
    )
    container = result.scalar_one_or_none()
    if container is not None:
        return container

    period = await db.get(SchedulePeriod, schedule_period_id)
    variant = await db.get(ScheduleVariant, period.schedule_variant_id)
    next_sort_order = await _next_sibling_sort_order(db, schedule_period_id, None)
    container = Activity(
        project_id=variant.project_id,
        schedule_variant_id=period.schedule_variant_id,
        schedule_period_id=schedule_period_id,
        task_name="Archived",
        activity_type="wbs_summary",
        code=await _next_role_code(db, variant.project_id, "A"),
        wbs_role="A",
        is_archive_container=True,
        sort_order=next_sort_order,
    )
    db.add(container)
    await db.commit()
    await db.refresh(container)
    return container


async def archive_activity(
    db: AsyncSession, activity_id: uuid.UUID, cascade: bool = True, recompute: bool = True,
) -> list[Activity]:
    """Actualise + reparent under the Archived container, instead of deleting
    (2026-07-04, per Maro): forces pct_complete to 100 ("all work is done to
    this point, not expecting to do more") and strips every relationship the
    archived subtree had, so it no longer drives or is driven by the live CPM
    network — but the row itself (and any baseline snapshot pointing at it)
    stays, for audit/assurance, rather than being lost outright. cascade=True
    (default) archives the whole WBS subtree together; cascade=False archives
    only this row, promoting its direct children up to its former parent
    first — same choice delete_activity already offers.

    Codes are deliberately left untouched here (unlike a real promote/demote,
    which _recompute_hierarchy renumbers) — the whole point is a stable,
    traceable reference back to what this activity was."""
    activity = await get_activity(db, activity_id)
    await _require_live_schedule_period(db, activity.schedule_period_id)
    if activity.is_archive_container:
        raise HTTPException(status_code=422, detail="The Archived container can't be archived")
    schedule_period_id = activity.schedule_period_id

    doomed_ids = {activity_id} if cascade is False else await _subtree_ids(db, schedule_period_id, activity_id)

    rel_result = await db.execute(
        select(ActivityRelationship).where(
            or_(
                ActivityRelationship.predecessor_id.in_(doomed_ids),
                ActivityRelationship.successor_id.in_(doomed_ids),
            )
        )
    )
    for rel in rel_result.scalars().all():
        await db.delete(rel)
    await db.commit()

    if not cascade:
        result = await db.execute(select(Activity).where(Activity.parent_id == activity_id))
        children = list(result.scalars().all())
        for child in children:
            child.parent_id = activity.parent_id
            child.sort_order = await _next_sibling_sort_order(
                db, schedule_period_id, activity.parent_id, exclude_id=child.id
            )
        await db.commit()

    archived_result = await db.execute(select(Activity).where(Activity.id.in_(doomed_ids)))
    archived_activities = list(archived_result.scalars().all())
    for a in archived_activities:
        a.pct_complete = Decimal(100)
        a.is_archived = True
        _apply_computed_fields(a)

    container = await _get_or_create_archive_container(db, schedule_period_id)
    activity.parent_id = container.id
    activity.sort_order = await _next_sibling_sort_order(db, schedule_period_id, container.id, exclude_id=activity.id)

    await db.commit()
    for a in archived_activities:
        await db.refresh(a)

    await create_reassessment(db, ReassessmentCreate(
        record_type="activity", record_id=activity.id,
        note="Archived — actualised to 100% complete, relationships removed, moved under the Archived WBS.",
    ))

    if recompute:
        await _recompute_hierarchy(db, schedule_period_id)
        await scheduling_cpm.recompute_schedule(db, schedule_period_id)
        # See create_activity's own comment on this same second call.
        await _recompute_hierarchy(db, schedule_period_id)
        await _attach_evm_fields(db, archived_activities)
    return archived_activities


async def delete_activity(
    db: AsyncSession, activity_id: uuid.UUID, cascade: bool = True, recompute: bool = True,
) -> bool:
    """Delete an activity. cascade=True (default) removes its whole WBS subtree too
    (MS Project's usual "delete summary task" behaviour). cascade=False deletes only
    this row and promotes its direct children up to its own level — they become
    siblings of what used to be this activity's siblings, per Maro's confirmed spec.

    Returns True if the activity was archived instead of deleted — an activity
    (or, in a cascade, any activity in its subtree) that appears in a saved
    baseline snapshot can no longer be hard-deleted at all (2026-07-04, per
    Maro): that would sever the very audit trail baselines exist to provide,
    so Archive is the only removal path available for it.

    recompute=False skips the hierarchy+CPM recompute at the end — for
    bulk_delete_activities below, which runs it once for the whole batch
    instead of once per item (2026-09-03, per Maro: a 132-activity bulk
    delete was running a full CPM recompute 132 times over)."""
    activity = await get_activity(db, activity_id)
    await _require_live_schedule_period(db, activity.schedule_period_id)
    if activity.is_archive_container:
        raise HTTPException(status_code=422, detail="The Archived container can't be deleted")
    schedule_period_id = activity.schedule_period_id

    doomed_ids = {activity_id} if cascade is False else await _subtree_ids(db, schedule_period_id, activity_id)

    if await _has_baseline_history(db, doomed_ids):
        await archive_activity(db, activity_id, cascade=cascade, recompute=recompute)
        return True

    # Explicitly ORM-delete any activity_relationships touching the row(s) about to be
    # removed *before* the activity delete, rather than leaning on the FK's ON DELETE
    # CASCADE alone. A DB-level cascade the ORM doesn't know about leaves a dangling,
    # merely-expired ActivityRelationship object (it holds FK columns) in the session's
    # identity map; a later unrelated query's autoflush pass touching that object's
    # expired FK attributes raises MissingGreenlet trying to refresh a row that no
    # longer exists. Doing the delete explicitly keeps the session's own state honest.
    rel_result = await db.execute(
        select(ActivityRelationship).where(
            or_(
                ActivityRelationship.predecessor_id.in_(doomed_ids),
                ActivityRelationship.successor_id.in_(doomed_ids),
            )
        )
    )
    for rel in rel_result.scalars().all():
        await db.delete(rel)
    await db.commit()

    # A schedule-managed cost element (Resources module) has no meaning once its
    # activity is gone — clean it up explicitly rather than leaving an orphaned,
    # still-budgeted line behind. Manually-unlinked elements are left alone, same
    # rule as everywhere else in app/services/cost_sync.py. Batched (one query,
    # one commit) rather than one round-trip per activity in the subtree.
    await cost_sync.delete_linked_cost_elements_bulk(db, doomed_ids)

    if not cascade:
        result = await db.execute(select(Activity).where(Activity.parent_id == activity_id))
        children = list(result.scalars().all())
        for child in children:
            child.parent_id = activity.parent_id
            child.sort_order = await _next_sibling_sort_order(
                db, schedule_period_id, activity.parent_id, exclude_id=child.id
            )
        await db.commit()

    # ON DELETE CASCADE (see app/models/activity.py) removes any remaining descendants
    # at the DB level — none left if cascade=False since they were just reparented away.
    # The ORM has no idea a DB-level cascade happened — only `activity` was explicitly
    # session.delete()'d — so any cascade-deleted descendants stay as stale "alive"
    # objects in the session's identity map afterward. expunge_all() (not expire_all())
    # detaches every object from the session without invalidating their already-loaded
    # attribute values — objects like the test/request-scoped Project or Period fixtures
    # that nothing here ever touches again stay perfectly readable off their last-known
    # values. expire_all() instead marks every attribute on every session object as
    # needing a fresh reload on next touch; if an unrelated later query's autoflush
    # pass ends up dirty-checking one of those expired objects mid-flight (observed with
    # ActivityRelationship's FK columns above before this was extracted into its own
    # explicit delete), reloading it requires a *nested* DB round-trip that the async
    # driver can't service from inside another one, raising MissingGreenlet.
    await db.delete(activity)
    await db.commit()
    db.expunge_all()
    if recompute:
        await _recompute_hierarchy(db, schedule_period_id)
        await scheduling_cpm.recompute_schedule(db, schedule_period_id)
        # See create_activity's own comment on this same second call.
        await _recompute_hierarchy(db, schedule_period_id)
    return False


async def bulk_delete_activities(db: AsyncSession, activity_ids: list[uuid.UUID]) -> tuple[int, int]:
    """Multi-select "Delete" in the Scheduling grid (Scheduling.tsx's own
    handleBulkDelete) used to call DELETE /activities/{id} once per
    top-level selected activity — each one paying delete_activity's own
    full hierarchy+CPM recompute (2026-09-03, per Maro: "takes a long time
    to delete all activities" — a real 132-activity P6 import's own
    multi-select delete was running that recompute 132 times over, by far
    the dominant cost; each individual delete's other DB work is already
    cheap). Reuses delete_activity's own per-item cascade/archive-if-
    baselined logic completely unchanged (recompute=False), then runs the
    recompute exactly once for the whole batch at the end.

    Every id must belong to the same (live) schedule period — true for
    every real caller, since the Scheduling grid only ever multi-selects
    within the one period it has open; not defended further than the
    natural 404/422 a stray cross-period id would hit inside
    delete_activity itself.

    Returns (deleted_count, archived_count)."""
    if not activity_ids:
        return 0, 0
    first = await get_activity(db, activity_ids[0])
    schedule_period_id = first.schedule_period_id
    await _require_live_schedule_period(db, schedule_period_id)

    deleted = 0
    archived = 0
    for activity_id in activity_ids:
        was_archived = await delete_activity(db, activity_id, cascade=True, recompute=False)
        if was_archived:
            archived += 1
        else:
            deleted += 1

    await _recompute_hierarchy(db, schedule_period_id)
    await scheduling_cpm.recompute_schedule(db, schedule_period_id)
    await _recompute_hierarchy(db, schedule_period_id)
    return deleted, archived
