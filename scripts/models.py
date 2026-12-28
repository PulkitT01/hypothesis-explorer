"""Data model for the extraction. Each file in data/studies/ holds one Paper.

The keys are the project's four parts: hypothesis, operationalization, context and evidence.
Within a test, `hypothesis` says which version of the hypothesis is tested, and
`operationalization` says how it was measured. So a difference under `hypothesis` is a difference
in meaning, and a difference under `operationalization` is a difference in measurement.

This follows Heger et al. (2024), https://doi.org/10.1007/978-3-031-63536-6_1. There, specification
and decomposition change the concept, and operationalization says what is actually tested.
"""

from enum import StrEnum
from pathlib import Path
from typing import Literal, Self

from pydantic import BaseModel, ConfigDict, TypeAdapter, model_validator

STUDIES = Path(__file__).parent.parent / "data" / "studies"
TOPICS = STUDIES.parent / "topics.json"


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True, use_attribute_docstrings=True)


# Fixed vocabularies


class Verdict(StrEnum):
    SUPPORTED = "supported"
    UNDECIDED = "undecided"
    QUESTIONED = "questioned"
    NEUTRAL = "neutral"


class Origin(StrEnum):
    NATIVE = "native"
    NON_NATIVE = "non-native"
    BOTH = "native and introduced"


class ComesFrom(StrEnum):
    SPECIES = "number of species"
    PRESENCE = "presence"
    DENSITY = "density"
    ONE_SPECIES = "one strong species"
    INDIVIDUALS = "number of individuals"


class WorksBy(StrEnum):
    COMPETITION = "competition"
    PREDATION = "predation"


class Success(StrEnum):
    NUMBER = "number of invasive species"
    OCCURRENCE = "occurrence of an invasive species"
    PROPORTION = "proportion of pools invaded"
    DENSITY = "invader density"
    DOMINANCE = "invader dominance"
    ABUNDANCE = "invader abundance"
    PREDATION = "predation pressure on the invader"


class Scale(StrEnum):
    PLOT = "plot"
    LAKE = "lake"
    COUNTY = "county"
    CONTAINER = "container"
    SITE = "site"


class Design(StrEnum):
    SURVEY = "survey"
    EXPERIMENT = "experiment"
    TETHERING = "tethering experiment"


# Building blocks


class Source(Model):
    """Where to look something up in the paper."""

    page: int
    """The journal's printed page, not the page count of the PDF."""
    where: str
    phrase: str
    """Search phrase that appears once in the paper, on this page."""


class Statement(Model):
    """One checked statement about a paper."""

    id: str
    field: str
    text: str
    """What the paper says."""
    note: str | None = None
    """What we conclude from it."""
    source: Source


class Hypothesis(Model):
    """Which version of the hypothesis a test is about. Differences here are differences in meaning.

    The coded fields are empty if the test isn't about resistance.
    """

    version: str
    invaders: str | None = None
    invader_origin: Origin | None = None
    resisters: str | None = None
    resister_origin: Origin | None = None
    comes_from: ComesFrom | None = None
    works_by: WorksBy | None = None

    @model_validator(mode="after")
    def all_codes_or_none(self) -> Self:
        codes = [v for k, v in self if k != "version"]
        if any(codes) and not all(codes):
            raise ValueError("code all fields of the hypothesis, or none")
        return self

    @property
    def is_about_resistance(self) -> bool:
        return self.comes_from is not None


class Operationalization(Model):
    """How that version was measured. Differences here are differences in measurement."""

    native_side: str
    invader_side: str
    method: str
    success: Success | None = None
    """Measure of invasion success. Empty if the test isn't about resistance."""
    scale: Scale
    design: Design
    source: Source


class Statistic(Model):
    """A number printed in the paper."""

    about: str
    name: Literal["r", "F"] | None = None
    value: float | None = None
    p: str | None = None


class Caveat(Model):
    by: Literal["authors", "ours", "decision"]
    text: str


class Evidence(Model):
    result: str
    statistics: list[Statistic] = []
    verdict: Verdict
    uncertainty: list[Caveat] = []
    source: Source


class Test(Model):
    __test__ = False  # not a pytest class

    id: str
    hypothesis: Hypothesis
    operationalization: Operationalization
    evidence: Evidence

    @model_validator(mode="after")
    def neutral_if_not_about_the_number_of_species(self) -> Self:
        # Presence counts as well: no native species against at least one.
        counts = self.hypothesis.comes_from in (ComesFrom.SPECIES, ComesFrom.PRESENCE)
        if counts == (self.evidence.verdict is Verdict.NEUTRAL):
            raise ValueError(f"{self.id}: the verdict doesn't fit what resistance comes from")
        return self


class Citation(Model):
    authors: list[str]
    year: int
    title: str
    journal: str
    volume: int
    issue: int | None = None
    first_page: int
    last_page: int
    doi: str


class HiKnowledgeEntry(Model):
    """How the Hi-Knowledge Excel codes the paper."""

    measure: str
    label: Verdict


class Paper(Model):
    id: str
    citation: Citation
    hi_knowledge: list[HiKnowledgeEntry]
    hypothesis: list[Statement]
    operationalization: list[Statement]
    context: list[Statement]
    evidence: list[Statement]
    tests: list[Test]

    @property
    def statements(self) -> list[Statement]:
        return self.hypothesis + self.operationalization + self.context + self.evidence

    @model_validator(mode="after")
    def consistent(self) -> Self:
        ids = [x.id for x in [*self.statements, *self.tests]]
        if len(ids) != len(set(ids)):
            raise ValueError("an ID is used twice")
        sources = [s.source for s in self.statements]
        sources += [x.source for t in self.tests for x in (t.operationalization, t.evidence)]
        pages = range(self.citation.first_page, self.citation.last_page + 1)
        if outside := {s.page for s in sources} - set(pages):
            raise ValueError(f"pages outside the paper: {outside}")
        return self


class TopicLabel(StrEnum):
    SAME = "same"
    MEANING = "meaning"
    MEASUREMENT = "measurement"
    NEITHER = "neither"


class TopicSummary(Model):
    """One study's cell in a row of the table."""

    summary: str
    map: list[str] = []
    """The study's words on the map: its answer first, then what it also does, if anything.
    Studies with the same words share a point."""
    ids: list[str]
    """The statements and tests behind the summary."""


class Topic(Model):
    """One row of the table, in data/topics.json. The page leaves out those labelled "neither"."""

    part: Literal["hypothesis", "operationalization", "context", "evidence"]
    name: str
    label: TopicLabel
    explanation: str
    studies: dict[str, TopicSummary]


# Access


def load(paper_id: str) -> Paper:
    """Load one paper, for example load("capers-2007")."""
    return Paper.model_validate_json((STUDIES / f"{paper_id}.json").read_text(encoding="utf-8"))


def load_all() -> list[Paper]:
    return [load(path.stem) for path in sorted(STUDIES.glob("*.json"))]


def load_topics() -> list[Topic]:
    return TypeAdapter(list[Topic]).validate_json(TOPICS.read_text(encoding="utf-8"))


MEANING = (
    "invaders",
    "invader_origin",
    "resisters",
    "resister_origin",
    "comes_from",
    "works_by",
)
MEASUREMENT = ("success", "scale", "design")


def compare(a: Test, b: Test) -> dict[str, list[str]]:
    """Name the fields in which two tests differ, split into meaning and measurement."""

    def differ(part: str, fields: tuple[str, ...]) -> list[str]:
        x, y = getattr(a, part), getattr(b, part)
        return [f for f in fields if getattr(x, f) != getattr(y, f)]

    return {
        "meaning": differ("hypothesis", MEANING),
        "measurement": differ("operationalization", MEASUREMENT),
    }
