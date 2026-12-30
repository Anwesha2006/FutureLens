from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

Level = Annotated[int, Field(ge=1, le=5)]
Goal = Literal[
    "career", "learning", "relationships", "creativity", "balance", "exploration"
]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class Habits(Strict):
    learning: Level
    consistency: Level
    initiative: Level


class Answers(Habits):
    stage: Literal["student", "working", "exploring", "other", "private"]
    reflection: Level
    clarity: Level
    adaptability: Level
    support: Level | None
    connection: Level | None
    organization: Level | None
    restoration: Level | None
    aspiration: Goal


class Query(Strict):
    answers: Answers
    seed: int = Field(default=2027, ge=0, le=2147483647)


class Change(Query):
    habits: Habits


WEIGHTS = {
    "career_learning": {"learning": 50, "initiative": 30, "adaptability": 20},
    "goal_readiness": {"clarity": 45, "consistency": 35, "initiative": 20},
    "financial_organization": {"organization": 65, "consistency": 25, "clarity": 10},
    "relationships_support": {"support": 45, "connection": 40, "adaptability": 15},
    "balance_rest": {"restoration": 65, "connection": 20, "reflection": 15},
    "exploration": {"initiative": 50, "adaptability": 30, "learning": 20},
}
OPTIONAL = ["support", "connection", "organization", "restoration"]
FEATURES = [
    "reflection",
    "clarity",
    "learning",
    "consistency",
    "adaptability",
    "initiative",
    *OPTIONAL,
]
VERSION = "synthetic-linear-v1"
LIMIT = "Synthetic agreement only. No event probabilities or real-world forecasts."


def target(values):
    return {
        d: sum(((values[k] or 3) - 1) * w for k, w in weights.items()) / 4
        for d, weights in WEIGHTS.items()
    }


def indices(values):
    return {k: int(v + 0.5) for k, v in target(values).items()}


def scenarios(query):
    state = query.seed
    for path, sign in [("baseline", 0), ("optimistic", 1), ("challenging", -1)]:
        values = query.answers.model_dump()
        for k in Habits.model_fields:
            if sign:
                state = (1664525 * state + 1013904223) % 2**32
                delta = 2 if state < 2**30 else 1
                values[k] = min(5, max(1, values[k] + sign * delta))
        yield path, values
