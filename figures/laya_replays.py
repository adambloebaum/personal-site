"""Record local inference on five fixed, single-seat deals for the portfolio."""

import json
import sys
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[1] / "src/data/hands.json"
# These examples cover a soft hand, a double, a push and both wins and losses.
SEEDS = [14, 4, 3, 16, 23]


def record(repo: Path):
    sys.path.insert(0, str(repo))
    from blackjack.engine import Game, Rules
    from blackjack.model import LayaPolicy
    from blackjack.reference import hit_bust_probability

    checkpoint = repo / "artifacts/checkpoints/released-v1"
    files = json.loads((checkpoint / "manifest.json").read_text())["files"]
    # The v1 model card identifies these files across documentation revisions.
    if (files["model.safetensors"]["sha256"] != "64ea2841949f306ed76c3032596c24bdc6cc5a0e45cfe25f180ee62468f151de"
            or files["rl_agent_config.json"]["sha256"] != "f977fd353d0c0c84a44dd08419369dbd3e91f5d80ad38b09da36588140e51096"):
        raise ValueError("Expected the released Laya Blackjack v1 weights and calibration")
    policy = LayaPolicy()
    policy.load(str(checkpoint), device="cpu")  # verifies the local package against its manifest
    replays = []
    for seed in SEEDS:
        game = Game(Rules(players=1, decks=6), seed=seed)
        game.deal()
        steps = []
        while game.phase == "playing":
            state = game.observation()
            hand = state["players"][0][0]
            answers = policy.predict(state)["answers"]
            move = answers["action"]["choice"]
            if move == "split":
                raise ValueError("These replays expect a single hand")
            steps.append({
                "cards": hand["cards"], "total": hand["total"], "soft": hand["soft"],
                "up": state["dealer"][0], "legal": state["legal_actions"], "choice": move,
                "modelBust": answers["hit_bust"]["noul"],
                "exactBust": round(hit_bust_probability(state), 5),
            })
            game.step(move)
        end = game.observation()
        hand = end["players"][0][0]
        if not steps or end["phase"] != "settled":
            raise ValueError("Expected decisions and a completed hand")
        replays.append({"steps": steps, "cards": hand["cards"], "total": hand["total"],
                        "dealer": end["dealer"], "dealerTotal": end["dealer_total"],
                        "outcome": hand["outcome"]})
    OUTPUT.write_text(json.dumps(replays, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    record(Path(sys.argv[1]).resolve())
