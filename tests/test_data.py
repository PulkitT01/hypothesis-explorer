import json
import re
from itertools import groupby, zip_longest

import jsonschema
import pytest
from export_schema import TARGET, schema_text
from models import STUDIES, compare, load, load_all, load_topics

FILES = sorted(STUDIES.glob("*.json"))


def test_exported_schema_is_up_to_date():
    assert TARGET.read_text(encoding="utf-8") == schema_text()


@pytest.mark.parametrize("path", FILES, ids=lambda p: p.stem)
def test_paper_fits_the_model(path):
    paper = load(path.stem)
    assert paper.id == path.stem
    jsonschema.validate(json.loads(path.read_text(encoding="utf-8")), json.loads(schema_text()))


@pytest.mark.parametrize("path", FILES, ids=lambda p: p.stem)
def test_statistics_are_printed_in_the_result(path):
    for test in load(path.stem).tests:
        printed = test.evidence.result.replace("−", "-")
        for s in test.evidence.statistics:
            if s.value is not None:
                assert re.search(rf"{s.name} = {s.value:g}0*(?!\d)", printed), (test.id, s)
            if s.p is not None:
                assert f"P {s.p}" in printed, (test.id, s)


def test_topics_point_to_their_own_paper():
    ids = {p.id: {x.id for x in [*p.statements, *p.tests]} for p in load_all()}
    for topic in load_topics():
        for paper, cell in topic.studies.items():
            assert set(cell.ids) <= ids[paper], (topic.name, paper)


def test_rows_on_the_page_are_ready_for_the_map():
    shown = [t for t in load_topics() if t.label != "neither"]
    studies = list(shown[0].studies)
    assert sorted(studies) == [p.id for p in load_all()]
    for topic in shown:
        assert list(topic.studies) == studies, topic.name
        words = [cell.map for cell in topic.studies.values()]
        assert all(len(w) in (1, 2) for w in words), topic.name
        # Studies that share a point have to be neighbors. Otherwise their lines cross.
        for row in zip_longest(*words):
            points = [text for text, _ in groupby(row) if text]
            assert len(points) == len(set(points)), (topic.name, points)


@pytest.mark.parametrize(
    "a, b, meaning, measurement",
    [
        ("Yamanishi-T1", "Yamanishi-T3", ["resisters"], []),
        ("Yamanishi-T1", "Yamanishi-T5", ["resisters"], ["success", "design"]),
        ("Capers-T1", "Capers-T5", ["comes_from"], ["success"]),
        ("Capers-T1", "Capers-T2", [], []),
    ],
)
def test_compare_splits_meaning_and_measurement(a, b, meaning, measurement):
    tests = {t.id: t for p in load_all() for t in p.tests}
    assert compare(tests[a], tests[b]) == {"meaning": meaning, "measurement": measurement}
