"""Aggregate the held-out season into a four-foot grid for the static shot map."""

import json
import sys
from functools import cache
from pathlib import Path

import pandas as pd

OUTPUT = Path(__file__).resolve().parents[1] / "src/data/rink.json"
# Stagger successive rows. Leave two feet for a dot inside the rounded boards.
CENTERS = [
    (x, row * 3.5)
    for row in range(-11, 12)
    for x in range(2 + 2 * (row % 2), 99, 4)
    if max(x - 72, 0) ** 2 + max(abs(row * 3.5) - 14.5, 0) ** 2 <= 26 ** 2
]


@cache
def nearest(x, y):
    # Arena adjustments sometimes place a shot just beyond the boards.
    return min(range(len(CENTERS)), key=lambda i: (x - CENTERS[i][0]) ** 2 + (y - CENTERS[i][1]) ** 2)


def export(path: Path):
    columns = ["season_start", "team", "shot_type", "x", "y", "is_goal", "predicted_xg"]
    shots = pd.read_parquet(path, columns=columns)
    shots = shots.loc[shots.season_start == 2024].copy()
    if len(shots) != 111255 or shots.isna().any().any():
        raise ValueError("Expected the complete 2024–25 regular-season benchmark")
    shots["cell"] = [nearest(x, y) for x, y in zip(shots.x, shots.y)]
    groups = shots.groupby(["team", "shot_type", "cell"]).agg(
        attempts=("is_goal", "size"), goals=("is_goal", "sum"), xg=("predicted_xg", "sum")
    )
    teams = {}
    for (team, kind, cell), count, goals, xg in groups.itertuples():
        # Compact records contain only counts and summed model probabilities.
        teams.setdefault(team, {}).setdefault(kind, []).append([cell, count, goals, round(xg, 6)])
    league = {}
    for (kind, cell), count, goals, xg in groups.groupby(level=["shot_type", "cell"]).sum().itertuples():
        league.setdefault(kind, []).append([cell, count, goals, round(xg, 6)])
    data = {"centers": CENTERS, "league": league, "teams": teams}
    OUTPUT.write_text(json.dumps(data, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    export(Path(sys.argv[1]))
