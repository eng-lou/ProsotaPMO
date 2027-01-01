"""Regression coverage for large imports, generation and dependency edits."""
from decimal import Decimal
import random
from uuid import UUID

import pytest
from fastapi import HTTPException
from sqlalchemy import select

from app.models.activity import Activity
from app.models.activity_relationship import ActivityRelationship
from app.models.cost_element import CostElement
from app.models.cost_rate_line import CostRateLine
from app.models.resource import Resource
from app.models.resource_assignment import ResourceAssignment
from app.services import cost_sync, p6_import, schedule_bulk_generate
from app.services.p6_import_parse import parse_pmxml
from app.services.scheduling_cpm import _find_cycle, _find_cycle_path, calculate_schedule


def test_long_chain_and_loop_do_not_need_a_python_frame_per_activity():
    nodes = [UUID(int=n) for n in range(10_000)]
    edges = list(zip(nodes, nodes[1:]))
    assert not _find_cycle(edges, set(nodes))
    assert p6_import._cycle_closing_pairs(edges) == set()
    edges.append((nodes[-1], nodes[0]))
    path = _find_cycle_path(edges, set(nodes))
    assert path[0] == path[-1]
    assert len(path) == len(nodes) + 1
    assert set(zip(path, path[1:])) == set(edges)
    assert p6_import._cycle_closing_pairs(edges) == {edges[-1]}


def test_cpm_rejects_cycle_before_updating_even_independent_tasks():
    tasks = [Activity(id=UUID(int=i), total_float_hours=Decimal(12)) for i in range(4)]
    links = [ActivityRelationship(predecessor_id=tasks[i].id, successor_id=tasks[j].id)
             for i, j in [(1, 2), (2, 3), (3, 1)]]
    with pytest.raises(HTTPException) as err:
        calculate_schedule(tasks, links, lookup=None, period=None)
    assert err.value.status_code == 422 and "circular dependency" in err.value.detail
    assert all(t.total_float_hours == 12 and t.start is None for t in tasks)


def test_skip_policy_matches_checking_each_prefix_in_source_order():
    rng = random.Random(73)
    nodes = [UUID(int=n) for n in range(15)]
    for _ in range(16):
        edges = [(rng.choice(nodes), rng.choice(nodes)) for _ in range(60)]
        accepted, skipped = [], set()
        for edge in edges:
            if _find_cycle(accepted + [edge], set(nodes)):
                skipped.add(edge)
            else:
                accepted.append(edge)
        assert p6_import._cycle_closing_pairs(edges) == skipped


async def test_p6_skips_only_closing_links_and_exact_duplicates(db, project):
    activities = ''.join(
        f'<Activity><ObjectId>{i}</ObjectId><Id>A{i}</Id><Name>Task {i}</Name>'
        '<Type>Task Dependent</Type><PlannedDuration>8</PlannedDuration></Activity>'
        for i in range(1, 5)
    )
    pairs = [(1, 2), (2, 3), (3, 1), (3, 4), (2, 3), (4, 2), (1, 2), (1, 5)]
    links = ''.join(
        f'<Relationship><PredecessorActivityObjectId>{a}</PredecessorActivityObjectId>'
        f'<SuccessorActivityObjectId>{b}</SuccessorActivityObjectId>'
        f'<Type>{"Start to Start" if i == 6 else "Finish to Start"}</Type><Lag>{i}</Lag></Relationship>'
        for i, (a, b) in enumerate(pairs)
    )
    xml = ('<APIBusinessObjects xmlns="http://xmlns.oracle.com/Primavera/P6Professional/V24.12/API/BusinessObjects">'
           f'<Project><Name>Validation</Name>{activities}{links}</Project></APIBusinessObjects>')
    summary = await p6_import.import_pmxml(db, project.id, parse_pmxml(xml.encode()))
    assert summary.relationship_count == 4
    assert len(summary.skipped) == 4
    assert '"3" and "1"' in summary.skipped[0]
    assert 'Duplicate relationship' in summary.skipped[1]
    assert '"4" and "2"' in summary.skipped[2]
    assert "wasn't imported" in summary.skipped[3]
    saved = (await db.scalars(select(ActivityRelationship))).all()
    assert sorted((r.lag_hours, r.relationship_type) for r in saved) == [
        (0, 'FS'), (1, 'FS'), (3, 'FS'), (6, 'SS'),
    ]


async def test_p6_existing_resource_match_includes_rate_and_type(db, project):
    resources = [
        Resource(project_id=project.id, name='Plant', resource_type=kind, unit='day', rate=rate)
        for kind, rate in [('equipment', 40), ('labour', 400), ('equipment', 400)]
    ]
    db.add_all(resources)
    await db.commit()
    xml = b"""<APIBusinessObjects xmlns="http://xmlns.oracle.com/Primavera/P6Professional/V24.12/API/BusinessObjects">
        <Resource><ObjectId>5</ObjectId><Name>Plant</Name><ResourceType>Nonlabor</ResourceType></Resource>
        <ResourceRate><ResourceObjectId>5</ResourceObjectId><PricePerUnit>50</PricePerUnit></ResourceRate>
        <Project><Name>Assigned plant</Name>
        <Activity><ObjectId>1</ObjectId><Id>A1</Id><Name>Task</Name><Type>Task Dependent</Type>
        <PlannedDuration>8</PlannedDuration></Activity>
        <ResourceAssignment><ActivityObjectId>1</ActivityObjectId><ResourceObjectId>5</ResourceObjectId>
        <PlannedUnits>8</PlannedUnits></ResourceAssignment></Project></APIBusinessObjects>"""
    await p6_import.import_pmxml(db, project.id, parse_pmxml(xml))
    assignment = (await db.scalars(select(ResourceAssignment))).one()
    assert assignment.resource_id == resources[-1].id
    assert len((await db.scalars(select(Resource))).all()) == len(resources)


async def test_bulk_validation_rejects_named_loop_and_duplicate_before_writes(
    client, project, live_schedule_period, db, monkeypatch,
):
    checks = []
    def record_check(edges, nodes):
        checks.append(len(edges))
        return _find_cycle_path(edges, nodes)

    monkeypatch.setattr(schedule_bulk_generate, '_find_cycle_path', record_check)
    tasks = [{'temp_id': str(i), 'task_name': name, 'duration_hours': 8}
             for i, name in enumerate(['Excavate', 'Form', 'Pour'])]
    links = [{'predecessor_temp_id': a, 'successor_temp_id': b} for a, b in [('0', '1'), ('1', '2'), ('2', '0')]]
    payload = dict(project_id=str(project.id), schedule_period_id=str(live_schedule_period.id),
                   activities=tasks, relationships=links)
    endpoint = '/api/v1/schedule-bulk-generate/'
    loop = await client.post(endpoint, json=payload)
    assert loop.status_code == 422
    assert checks == [3]
    assert all(t['task_name'] in loop.json()['detail'] for t in tasks)
    links[-1] = dict(links[0])
    duplicate = await client.post(endpoint, json=payload)
    assert duplicate.status_code == 422
    assert 'Duplicate FS' in duplicate.json()['detail']
    assert await db.scalar(select(Activity.id)) is None
    links[-1]['relationship_type'] = 'SS'
    accepted = await client.post(endpoint, json=payload)
    assert accepted.status_code == 201, accepted.text
    assert checks == [3, 3]

    # A pair with two valid link types must still reject the reverse cleanly.
    ids = accepted.json()['activity_ids_by_temp_id']
    api = '/api/v1/activity-relationships/'
    reverse = await client.post(api, json={'predecessor_id': ids['1'], 'successor_id': ids['0']})
    assert reverse.status_code == 422 and 'reverse' in reverse.json()['detail'].lower()
    ss = await db.scalar(select(ActivityRelationship).where(ActivityRelationship.relationship_type == 'SS'))
    collision = await client.patch(api + str(ss.id), json={'relationship_type': 'FS', 'lag_hours': 1})
    assert collision.status_code == 422
    await db.refresh(ss)
    assert (ss.relationship_type, ss.lag_hours) == ('SS', Decimal(0))


@pytest.mark.parametrize("master", [True, False])
async def test_generated_costs_use_one_batch_only_on_master(
    client, db, project, schedule_variant, live_schedule_period, monkeypatch, master,
):
    schedule_variant.is_master = master
    await db.commit()
    calls = []
    sync = cost_sync.sync_cost_elements_from_resources_bulk

    async def record_sync(session, ids):
        calls.append(set(ids))
        await sync(session, ids)

    monkeypatch.setattr(cost_sync, 'sync_cost_elements_from_resources_bulk', record_sync)
    payload = dict(
        project_id=str(project.id), schedule_period_id=str(live_schedule_period.id),
        activities=[
            dict(temp_id="root", task_name="Deck", duration_hours=0),
            dict(temp_id="a", parent_temp_id="root", task_name="Set out", duration_hours=8),
            dict(temp_id="b", parent_temp_id="root", task_name="Pour", duration_hours=16, discipline="Concrete"),
        ],
        resources=[
            dict(temp_id="mix", name="Mix", resource_type="material", unit="m3", rate=100),
            dict(temp_id="gang", name="Gang", resource_type="crew", unit="day", rate=800),
        ],
        assignments=[
            dict(activity_temp_id="a", resource_temp_id="gang", utilisation_pct=50),
            dict(activity_temp_id="b", resource_temp_id="gang"),
            dict(activity_temp_id="b", resource_temp_id="mix", quantity=5),
        ],
    )
    resp = await client.post("/api/v1/schedule-bulk-generate/", json=payload)
    assert resp.status_code == 201, resp.text
    ids = resp.json()['activity_ids_by_temp_id']
    costs = {str(c.linked_activity_id): (c.element_group, c.budget)
             for c in await db.scalars(select(CostElement))}
    rates = list(await db.scalars(select(CostRateLine)))
    if master:
        assert calls == [{UUID(ids['a']), UUID(ids['b'])}]
        assert costs == {ids['a']: ('Deck', 400), ids['b']: ('Concrete', 2100)}
        assert len(rates) == 3
    else:
        assert calls == [] and costs == {} and rates == []
