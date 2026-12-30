import os
from typing import Annotated, Literal

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import Field

from . import inference
from .scoring import (
    LIMIT,
    OPTIONAL,
    VERSION,
    WEIGHTS,
    Change,
    Goal,
    Habits,
    Query,
    Strict,
    scenarios,
)

Index = Annotated[int, Field(ge=0, le=100)]


class Indices(Strict):
    career_learning: Index
    goal_readiness: Index
    financial_organization: Index
    relationships_support: Index
    balance_rest: Index
    exploration: Index


class Path(Strict):
    id: Literal["baseline", "optimistic", "challenging"]
    habits: Habits
    indices: Indices


class Output(Strict):
    schemaVersion: Literal["1"] = "1"
    seed: int
    source: Literal["rule_based", "synthetic_model"]
    profile: Goal
    indices: Indices
    missing: list[str]
    explanations: dict[str, list[str]]
    scenarios: list[Path] = Field(min_length=3, max_length=3)
    limitations: str = LIMIT


app = FastAPI(title="FutureLens", version="1")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        v.strip()
        for v in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
    ],
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def bounded(request: Request, call_next):
    if request.method == "POST":
        buf = bytearray()
        async for chunk in request.stream():
            if len(buf) + len(chunk) > 4096:
                return JSONResponse(
                    {"detail": "Limit answers to 4096 bytes."}, status_code=413
                )
            buf.extend(chunk)
        request._body = bytes(buf)
    res = await call_next(request)
    res.headers["Cache-Control"] = "no-store"
    return res


@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    return JSONResponse(
        {"detail": [{"field": e["loc"], "reason": e["msg"]} for e in exc.errors()]},
        status_code=422,
    )


@app.get("/health")
def health():
    return {
        "status": "ok",
        "modelVersion": VERSION if inference.model is not None else None,
    }


@app.post("/v1/scenario")
def scenario(q: Query) -> Output:
    options = list(scenarios(q))
    source, results = inference.predict([v for _, v in options])
    paths = [
        Path(
            id=name, habits=Habits(**{k: v[k] for k in Habits.model_fields}), indices=r
        )
        for (name, v), r in zip(options, results)
    ]
    return Output(
        seed=q.seed,
        source=source,
        profile=q.answers.aspiration,
        indices=paths[0].indices,
        scenarios=paths,
        missing=[k for k in OPTIONAL if getattr(q.answers, k) is None],
        explanations={k: list(v) for k, v in WEIGHTS.items()},
    )


@app.post("/v1/simulate")
def simulate(q: Change) -> Output:
    return scenario(
        Query(answers=q.answers.model_copy(update=q.habits.model_dump()), seed=q.seed)
    )
