import json
import re

import jsonschema
import pytest
from export_schema import TARGET, schema_text
from models import STUDIES, load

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
