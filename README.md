# Realm Match — Cultivation Matchmaker

A static browser-based cultivation match simulator. No backend, database, account, or local storage is required.

## Run locally
Open `index.html` in a modern browser.

## Publish with GitHub Pages
1. Create a public GitHub repository.
2. Upload `index.html`, `style.css`, and `script.js` to the repository root.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/(root)`, then save.
5. Wait for the deployment URL shown by GitHub Pages.

## Rules implemented
- Two matches per challenge; each match has three turns.
- Win at least two turns to win a match.
- Opponent element is randomized on every turn.
- Match 2 uses a newly generated opponent, not the Match 1 opponent.
- Lose either match and the challenge ends.
- After winning Match 2, choose Continue Streak or Refresh All.
- Continue Streak keeps player details and starts a new two-match challenge.
- Refresh All returns to setup.
- Player level is informational only; no persistent storage is used.

The matchmaking ranges and faction/element modifiers follow the prototype assumptions and can be adjusted if the game's official rules differ.

## Theme artwork
The main header includes an ornamental Chinese red-crowned crane illustration (`chinese-crane.png`) as a subtle background accent.


## Heaven Formation calculation
The player can select a standard Heaven Formation level or choose **Custom percentage** and enter a bonus from 0% to 100%. Custom percentage applies to the player's Heaven Formation calculation.

Random opponent Heaven Formation probabilities depend on the entered cultivation level:
- Level 16: 95% chance of Level 3–5; 5% chance of None–Level 2.
- Level 17: 96% chance of Level 4–5; 4% chance of None–Level 3.
- Other levels: uniformly random from None (0%) through Level 5.

| Level | Foundation bonus |
|---|---:|
| 1 | 2% |
| 2 | 5% |
| 3 | 7% |
| 4 | 10% |
| 5 | 15% |

**Effective power = Foundation + (Foundation × Heaven Formation rate).**

For example, Foundation 1,000,000 with Heaven Formation Level 3 adds 70,000, for 1,070,000 effective power. Element and faction modifiers are then applied to effective power in the battle comparison.

The separate +7% Secret Realm notice in the supplied screenshot is not automatically applied: it appears to be a separate realm buff, and this version does not add it to either fighter without a user-selected realm setting.


## Battle display update
Before choosing an element, each fighter card shows Foundation and Heaven Formation level. Both fighters are shown at the same cultivation level as the player. After each element choice, a turn-by-turn computation panel shows Foundation after the faction adjustment, Magic Spell (0), Heaven Formation, final combat power, and the turn result.


## Updated combat calculation order
1. Compare elements to identify the advantaged and disadvantaged fighter (Fire > Wood, Water > Fire, Wood > Water).
2. Apply the faction modifier to Foundation:
   - Same faction: advantaged +5%, disadvantaged -5%.
   - Different factions: advantaged +10%, disadvantaged -10%.
   - If neither side has an elemental advantage, neither receives a faction adjustment.
3. Apply Heaven Formation to the adjusted power:
   - Adjusted power × Heaven Formation rate = formation bonus.
   - Final combat power = adjusted power + formation bonus.

There is no separate elemental percentage multiplier. Element advantage determines which fighter receives the faction modifier. Heaven Formation is calculated after the faction adjustment.


## Compact battle result and Heaven Formation None option
Battle results now use the compact stat order: Foundation (after the faction modifier), Magic Spell (0), Heaven Formation, then Final Combat Power. The setup Heaven Formation selector includes None (0%). Random opponents can also receive None or Levels 1–5. The faction percentage is shown beside Foundation rather than as a separate verbose calculation row.


## Reliability and validation notes
- Element, faction, and progression controls use a single delegated click handler on the stable app container. This avoids losing the combat click action when the battle UI is re-rendered.
- A turn can only be resolved while the battle is active and fewer than three turns have been played.
- Opponent Heaven Formation selection includes None (0%) through Level 5, matching the actual random-generation logic.

## Water Mystic Art (Cultivation Levels 15–17)
- The setup screen shows an optional Water Mystic Art checkbox only when the entered level contains 15, 16, or 17 (including labels such as `Lv.15 T3`).
- If equipped, the player's Water Mystic Art adds +5% of their Foundation/base power only on turns where they choose Water.
- Random opponents at eligible levels independently have a 95% chance to receive the Water Mystic Art; otherwise they have none.
- The opponent's bonus activates only when that opponent randomly chooses Water.
- The bonus is shown as its own computation row and is applied before Heaven Formation.
