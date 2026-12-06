# KNN Tamil Movie Recommendation Backend

A FastAPI backend powered by `scikit-learn`'s `NearestNeighbors` (Euclidean distance) to recommend similar Tamil movies based on a 5-dimensional mood rating vector: `["love", "comedy", "thriller", "melody", "action"]`.

## Project Structure

```text
KNN-Movie-Recommendation-Python-BackEnd/
├── main.py            # FastAPI server, KNN model setup, logging, and endpoints
├── movies.json        # 100-movie dataset with metadata and mood ratings
├── requirements.txt   # Python dependencies
└── README.md          # Project documentation