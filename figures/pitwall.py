"""Trim the F1 explorer's posterior draws to what the static pit-strategy figure needs."""

import json
import sys
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[1] / "src/data/pitwall.json"


def export(repo: Path):
    source = json.loads((repo / "explorer/posterior_payload.json").read_text())
    draws = source["global_draws"]
    if source["meta"]["n_draws"] != 200 or len(source["circuits"]) != 24:
        raise ValueError("Expected 200 posterior draws for 24 circuits")
    rounded = lambda rows: [[round(x, 4) for x in row] for row in rows]
    data = {
        "meanTemp": source["meta"]["global_mean_temp_c"],
        # Columns are soft, medium, hard. Drift is one unseen weekend's slope shift per draw.
        "theta": rounded(draws["theta"]),
        "gamma": rounded(draws["gamma"]),
        "alpha": rounded(draws["alpha"]),
        "drift": rounded([[t * z for t, z in zip(*row)] for row in zip(draws["tau_race"], draws["z_race"])]),
        "pitNoise": [round(z, 3) for z in draws["z_pit"]],
        "circuits": [
            {
                "name": c["name"],
                "laps": c["default_laps"],
                "temp": round(c["default_temp_c"]),
                "pit": round(c["pit_loss_med"] * 2) / 2,
                "pitSd": c["pit_loss_sd"],
                "u": rounded(c["u_draws"]),
                "actual": c["actual_24_25"] and {
                    "stops": c["actual_24_25"]["modal_stops"],
                    "races": c["actual_24_25"]["n_dry_races_24_25"],
                },
            }
            for c in sorted(source["circuits"], key=lambda c: c["name"])
        ],
    }
    OUTPUT.write_text(json.dumps(data, separators=(",", ":")) + "\n")


if __name__ == "__main__":
    export(Path(sys.argv[1]))
