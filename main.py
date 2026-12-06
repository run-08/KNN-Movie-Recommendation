import json
import logging
from pathlib import Path
from typing import List
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
from pydantic import BaseModel
from sklearn.neighbors import NearestNeighbors

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("knn_movie_backend")

FEATURES = ["love", "comedy", "thriller", "melody", "action"]
BASE_DIR = Path(__file__).resolve().parent
MOVIES_PATH = BASE_DIR / "movies.json"

with MOVIES_PATH.open("r", encoding="utf-8") as f:
    raw = json.load(f)
    MOVIES = raw["movies"] if isinstance(raw, dict) and "movies" in raw else raw

X = np.array(
    [
        [
            float(
                m["ratings"][feat]
                if isinstance(m.get("ratings"), dict)
                else m.get(feat, 0.0)
            )
            for feat in FEATURES
        ]
        for m in MOVIES
    ]
)

knn_model = NearestNeighbors(
    n_neighbors=min(20, max(1, len(MOVIES))), metric="euclidean"
)
knn_model.fit(X)
logger.info("Loaded %d movies and fitted KNN model on features %s", len(MOVIES), FEATURES)

app = FastAPI(title="KNN Tamil Movie Recommendation Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PreferencesRequest(BaseModel):
    preferences: List[float]
    k: int = 6
    exclude_title: str | None = None


@app.get("/health")
def health():
    logger.info("Health check requested | movies_loaded=%d", len(MOVIES))
    return {"status": "ok", "movies_loaded": len(MOVIES)}


@app.post("/recommend")
def recommend(req: PreferencesRequest):
    logger.info(
        "Recommend request | k=%d | exclude=%s | preferences=%s",
        req.k,
        req.exclude_title,
        req.preferences,
    )

    if len(req.preferences) != len(FEATURES):
        logger.warning(
            "Invalid preferences length: expected %d, got %d",
            len(FEATURES),
            len(req.preferences),
        )
        return {
            "error": f"Expected {len(FEATURES)} values for {FEATURES}, got {req.preferences}"
        }

    n_neighbors = min(len(MOVIES), max(1, req.k + 1))
    distances, indices = knn_model.kneighbors([req.preferences], n_neighbors=n_neighbors)

    results = []
    for idx, dist in zip(indices[0], distances[0]):
        movie = MOVIES[int(idx)]
        title = movie.get("title") or movie.get("name")
        if req.exclude_title and title and title.lower() == req.exclude_title.lower():
            continue
        results.append({
            "movie": movie,
            "distance": round(float(dist), 3),
        })
        if len(results) >= req.k:
            break

    formatted_recs = [
        f"{item['movie'].get('title') or item['movie'].get('name')} ({item['distance']})"
        for item in results
    ]
    logger.info("Recommended movies (%d): %s", len(results), ", ".join(formatted_recs))

    return {"recommendations": results}