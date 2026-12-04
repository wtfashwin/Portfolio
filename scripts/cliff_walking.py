"""Tabular Q-learning on the cliff-walking grid (Sutton & Barto, Example 6.6).

NumPy only. Writes the run the portfolio charts to src/cliff-walking-run.json:
  python3 scripts/cliff_walking.py
"""
import json
import pathlib

import numpy as np

ROWS, COLS = 4, 12
START, GOAL = (3, 0), (3, 11)
MOVES = [(-1, 0), (0, 1), (1, 0), (0, -1)]  # up, right, down, left
ALPHA, GAMMA, EPSILON, EPISODES, SEED = 0.5, 1.0, 0.1, 500, 7
SNAPSHOTS = (1, 20, 100, 500)


def step(state, action):
    row = min(max(state[0] + MOVES[action][0], 0), ROWS - 1)
    col = min(max(state[1] + MOVES[action][1], 0), COLS - 1)
    if row == ROWS - 1 and 0 < col < COLS - 1:
        return START, -100, True  # stepped onto the cliff: back to the start
    return (row, col), -1, False


def choose(Q, state, rng):
    if rng.random() < EPSILON:
        return int(rng.integers(4))
    best = np.flatnonzero(Q[state] == Q[state].max())
    return int(rng.choice(best))  # break ties at random


def train(seed=SEED):
    rng = np.random.default_rng(seed)
    Q = np.zeros((ROWS, COLS, 4))
    episodes, snapshots = [], {}
    for episode in range(1, EPISODES + 1):
        state, total, falls, steps = START, 0, 0, 0
        while state != GOAL:
            action = choose(Q, state, rng)
            nxt, reward, fell = step(state, action)
            Q[state][action] += ALPHA * (reward + GAMMA * Q[nxt].max() - Q[state][action])
            state, total, falls, steps = nxt, total + reward, falls + fell, steps + 1
        episodes.append({"reward": total, "falls": falls, "steps": steps})
        if episode in SNAPSHOTS:
            snapshots[episode] = Q.max(axis=2).round(2).tolist()
    return Q, episodes, snapshots


def greedy_path(Q):
    state, path = START, [list(START)]
    while state != GOAL and len(path) <= ROWS * COLS:
        state, _, fell = step(state, int(np.argmax(Q[state])))
        path.append(list(state))
        if fell:
            break
    return path


def main():
    Q, episodes, snapshots = train()
    path = greedy_path(Q)
    run = {
        "params": {"rows": ROWS, "cols": COLS, "alpha": ALPHA, "gamma": GAMMA, "epsilon": EPSILON, "episodes": EPISODES, "seed": SEED},
        "episodes": episodes,
        "snapshots": {str(k): v for k, v in snapshots.items()},
        "path": path,
        "pathSteps": len(path) - 1,
        "reachedGoal": path[-1] == list(GOAL),
    }
    out = pathlib.Path(__file__).resolve().parent.parent / "src" / "cliff-walking-run.json"
    out.write_text(json.dumps(run, separators=(",", ":")) + "\n")
    worst = min(range(EPISODES), key=lambda i: episodes[i]["reward"])
    print(f"greedy path: {run['pathSteps']} steps, goal reached: {run['reachedGoal']}")
    print(f"worst episode: {worst + 1}, reward {episodes[worst]['reward']}, falls {episodes[worst]['falls']}")
    print(f"last 10 episodes mean reward: {np.mean([e['reward'] for e in episodes[-10:]]):.1f}")


if __name__ == "__main__":
    main()
