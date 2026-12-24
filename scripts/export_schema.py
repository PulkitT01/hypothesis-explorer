"""Write the data model as JSON Schema, for the website and for other languages."""

import json
from pathlib import Path

from models import Paper

TARGET = Path(__file__).parent.parent / "schema" / "paper.schema.json"


def schema_text() -> str:
    return json.dumps(Paper.model_json_schema(), indent=2, ensure_ascii=False) + "\n"


if __name__ == "__main__":
    TARGET.parent.mkdir(exist_ok=True)
    TARGET.write_text(schema_text(), encoding="utf-8")
