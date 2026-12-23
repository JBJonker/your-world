# Your World

Your World is an offline, single-player pixel-art action RPG. Choose one of five heroes, fight through ten landscapes, and defeat the Divine Vampire. Falling into a pit gives you one chance to fight your way back from the Underworld.

## Quick start

Open `index.html` in Firefox, or run these commands on Linux:

```sh
git clone https://github.com/JBJonker/your-world.git
cd your-world
firefox index.html
```

The entire game, including its artwork, lives in `index.html`. No build, local server, account, or internet connection is needed to play. The game uses a 400×240 Canvas with integer scaling and 30 updates per second.

Press **Enter** to play as a guest. Browse the cards with the arrow keys, hover over a card, or press **1–5**. Click or press **Enter** to confirm. Progress lasts for the current run; only keybindings are saved locally.

## Heroes

| Key | Hero | HP | Weapon | Special |
|---|---|---:|---|---|
| 1 | Magician | 100 | Arc bolt | Frost nova |
| 2 | Cutpurse | 100 | Twin knives | Blade spin |
| 3 | Knight | 150 | Greatsword | Shield bash |
| 4 | Monkey | 95 | Bamboo staff | Tail sweep |
| 5 | Mech | 125 | Rail cannon | Ion lance |

## Controls and campaign

1. **Movement.** Use WASD or the arrow keys. Press **P** to pause or resume.
2. **Attacks.** Hold **Space** for basic attacks. Press **N** for a special and **M** to dodge.
3. **Campaign.** Coast → Dunes → Heath → Forest → Stone Road → Village → Bridge → Fortress → Castle Courtyard → Dungeons. Each map has its own melee and ranged monsters. Enemy HP starts at 60 and rises by 4 per level to 96. Detection range, speed, attack frequency and damage also increase. Defeat all enemies and enter the gate.
4. **Combat.** Move with WASD or arrows. Your hero faces the last movement direction. Hold Space to attack the closest enemy in range. Press N for your hero's special attack. The world shakes for eight frames while the status bars stay still. When wounded, approach green drops: they accelerate toward you within 86 world units and restore up to 15 HP.
5. **Dodge.** Tap M to dash in your movement direction or away from the nearest enemy when stationary. You are immune for 8 ticks, with a 1.5 second cooldown.
6. **Rewards.** After levels 1–9 press 1 (+25 max HP), 2 (+2 HP per second), 3 (+20% basic attack speed), or 4 (+25% basic and special damage). Bonuses stack additively. Levels start at full health. In level 10 defeat the Divine Vampire (1,440 HP) to win directly after its death animation. R restarts with all earned bonuses.
7. **Retry.** After a normal defeat, R retries the current level with earned upgrades. Enter returns from defeat or final victory to selection; Esc returns to login. Selecting a character starts fresh.

Press **P** to pause or resume, including bonus timers. Each level spans 2,400 world units. Pit counts from level 1 to 10: 0, 1, 3, 6, 2, 0, 7, 1, 9, 0. The camera follows gradually without zooming. A unicorn flashes across the screen on the fifth kill of each level.

**Underworld.** Falling into a pit sends you to a separate arena with six enemies. They have 25% more HP and deal 25% more damage than monsters on the current level. Defeat them and press Enter to return near the pit at full health with your progress intact. If defeated here, Enter or Esc returns to the main menu; there is no retry.

## Loot and specials

Health pickups and their shadows fade away over three seconds. Speed pickups do not expire on the ground.

Defeat the armored cat (816 HP) at the end of level 3 to earn a mouse companion for the rest of the run. The Halloween pumpkin (684 HP) guards the middle of level 5. Every third unicorn stops mid-screen for a glittery fart, then covers its mouth with a hoof.

Each glitter fart rolls once: 25% magnet (+30% pickup radius and +20% pull speed), 25% potion (+5% hero size and basic/special reach), 25% glitter poop, 25% nothing. Magnets and potions stack additively until a new hero is selected. Glitter poop stays on the ground until stepped on. Its boot stains and the new streaks they leave diminish over 33 walking steps. Standing still and dodging do not use steps.

Blade Spin and Tail Sweep follow the hero and hit each enemy once per cast. Other specials stay where they were cast. Damage rises above enemies in gold and above the hero in red, staying opaque for 0.5 seconds and fading for 0.5 seconds. Heroes step in proportion to distance traveled. Monsters face their target and cast silhouette shadows. Hills and dips are visual and do not change movement speed.

Each kill independently has a 17% chance to drop a golden lightning bolt alongside healing loot. Even at full HP, each bolt adds 15% walking speed for 60 seconds. Bonuses carry into the next level and expire separately. The HUD shows the total bonus and time until the next expiration.

Every kill also rolls a separate 5% chance for a feathered shoe. Each shoe adds 8% of base dodge distance and 5% of base walking speed until a new hero is selected. Two shoes give 116% distance and 110% walking speed. Bolts and shoes add their percentages to the same base walking speed.

Floating green crosses heal organic heroes; green wrenches repair the Mech. The stone arch opens when the last enemy falls in levels 1–9.

The Cutpurse's third consecutive basic hit on the same enemy deals 50% bonus damage. The Knight stuns in a 140° forward arc for 1.1 seconds. The Monkey pushes enemies back and staggers them for 0.8 seconds. The Mech pierces all targets in a 300-unit lane. Aim the Knight and Mech specials with the last movement direction; the arrow near the hero shows the aim before casting.

## Settings

Click Settings or press S on the guest login screen. Click an action or press 1–7, then press a letter, digit, arrow, Shift or Space. Occupied keys swap actions. Unassigned arrows remain movement shortcuts. Esc cancels a pending change or returns to the menu. R restores defaults when not listening for a key. Bindings are saved locally when browser storage is available.

## Testing

From the project directory, run either check in Firefox:

```sh
firefox "file://$PWD/index.html#test"
firefox "file://$PWD/index.html#balance"
```

The smoke test plays all ten levels with each hero and checks controls, combat, loot, upgrades, and the Underworld. A green **PASS** screen lists the checks; a red **FAIL** screen identifies the failed check. Remove the URL fragment and reload to play.

### Combat comparison

Open `index.html#balance` to repeat 108 scripted fights per hero. Each encounter type uses 12 placements on each of levels 1, 5 and 10. All heroes receive identical upgrades per level. The bot pursues the closest enemy, attacks normally and casts within 95% of special range. No dodge, pits or random buffs; healing drops are active. The boss is a melee test enemy with six times normal HP. The final column shows mean remaining health as a percentage of maximum, counting losses as zero.

| Hero | Boss wins before → after (of 36) | Mean time per boss win before → after | Final mean HP across all fights |
|---|---:|---:|---:|
| Magician | 36 → 36 | 3.43 → 3.43 s | 79% |
| Cutpurse | 27 → 36 | 2.33 → 2.00 s | 80% |
| Knight | 36 → 36 | 2.78 → 2.83 s | 78% |
| Monkey | 24 → 36 | 2.64 → 2.66 s | 81% |
| Mech | 36 → 36 | 2.71 → 2.50 s | 80% |

All five heroes won all 36 melee and 36 mixed encounters in both versions. These are controlled comparisons, not human win rates. Mean win times exclude losses, so the Cutpurse and Monkey averages now include tougher encounters.
