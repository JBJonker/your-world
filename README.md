# Your World

Your World is an offline, single-player action RPG. Choose one of ten illustrated mechs, fight through ten districts, and defeat the Divine Vampire. Falling into a pit gives you one chance to fight your way back from the Underworld.

## Quick start

Open `index.html` in Firefox, or run these commands on Linux:

```sh
git clone https://github.com/JBJonker/your-world.git
cd your-world
firefox index.html
```

The entire game, including its artwork, lives in `index.html`. No build, local server, account, or internet connection is needed to play. A 1600×960 canvas renders the 800×480 logical playfield at double density. Terrain is cached. The 20 regular enemy designs use 16 headings with a shared cache of up to 80 rendered frames and shadows. The simulation runs at 30 updates per second.

Press **C** for a persistent career or **Enter** for a one-off guest run. Browse the cards with the arrow keys, hover over a card, or press **1–9 or 0**. Click or press **Enter** to confirm.

## Career and saves

Choose difficulty on the title screen, then press **C**. Select one of 12 slots with the mouse or arrows, press **Enter**, choose a mech and type an optional pilot name. Each pilot has a separate difficulty, hangar, equipment and campaign. An occupied slot opens its hangar. To remove a pilot, select the slot and confirm **Delete** twice.

| Where | Controls |
|---|---|
| Mission | **Esc** docks in the hangar. **P** pauses; **Esc** or **P** while paused resumes. **Q** while paused saves and exits to the pilot archive. |
| Hangar | **Enter** deploys or resumes. **A** opens attributes, **I** equipment, **B** construction, **H** the hangar. **Q** saves and exits. |
| Attributes / construction | Click an upgrade or use its number to buy one tier. Alternatively select with ↑ ↓ and press **Enter**. |
| Equipment | Click a part or use ← → to switch sides and ↑ ↓ to select. **Page Up/Down** jumps between pages. **Enter** equips, swaps or removes a part. **R** recycles cargo into scrap; Legendary or higher requires confirmation. |

Career saves use the browser's local storage. Autosaves run after kills, district transitions, equipment changes and purchases, every ten seconds of play and on page exit. Docking freezes combat, including in the Underworld. Returning to the same file and Firefox profile restores the encounter, HP, enemies, loot and remaining boost times. Use **Q** from pause or the hangar before closing the browser.

**Portable backup:** In the hangar press **E** to export a JSON checkpoint before moving the game, switching profiles or clearing browser data. Press **I** on an empty archive slot to import. A portable checkpoint restarts the current district on the surface, retaining the pilot, gear, upgrades, companion and permanent pickups. Temporary effects and in-progress combat are local-save only.

### Progression

- Defeat enemies to earn scrap and XP. Pilot levels are independent of districts. Each level up to 100 grants +1 max HP and three points to distribute among Power, Intelligence, Vitality, Agility, Precision, Engineering and Luck. The attributes screen separates allocated points from equipment bonuses.
- Gear goes directly into cargo. Each enemy has a 14% base drop chance, increased by Luck. Bosses guarantee at least Rare gear. Ten mounting positions accept randomized parts from Common through Uncommon, Rare, Epic, Legendary, Mythic and Divine. Legendary and higher parts grant healing on kill, extra boss damage or extra scrap. Identical perks do not stack.
- Cargo starts at 24 parts. When full, a better drop replaces the lowest rarity in cargo; otherwise the new part is recycled. Installed gear is never auto-recycled.
- Regular kills pay 1 scrap and bosses pay 7.5. Recycling pays 2/4/6/8/10/12/14 scrap by rarity. Reaper adds 0.5 per kill. Existing balances are retained.
- Each facility has three upgrades costing 30, 85 and 180 scrap. Each Cargo Bay tier adds eight slots, each Med Bay tier adds five max HP, and each Salvage Rig tier gives 0.5 extra scrap per kill.
- Choose a district reward to dock before the next mission. Normal defeats allow retries. Losing in the Underworld ends the run and resets district bonuses and pickups. Pilot XP, attributes, gear, scrap and buildings survive. Victory unlocks another run with earned powers.

### Hangar stations

Use the buttons below the mech or the shortcuts below. Select with the mouse or arrows. Existing career slots gain talent points for levels already earned. New records start counting when the slot is upgraded.

| Key | Station | How it works |
|---|---|---|
| **M** | World map | Select a cleared district and press Enter to replay it. Your campaign stays paused, even across saves. Finish for two gems of the displayed type. To abandon a sortie, dock, open the map and press Enter. Underworld defeat on a sortie ends only the sortie. Portable exports always use the campaign district. |
| **T** | Talents | Spend one point per level after level 1 with Enter. Follow any of three paths down, unlocking each prerequisite at rank one. The final nodes enhance finishing hits, defence at low HP, or critical damage. R refunds all points for 10 scrap. |
| **F** | Forge | Select a mount. Enter crafts a matching part into cargo for 18 scrap. U adds +1 to each attribute of an installed part for 12 scrap, up to three times. R changes its last attribute for 6 scrap. |
| **G** | Gem sockets | Each installed part accepts two gems. Use 1–4 for Ruby (+3 Power), Sapphire (+3 Intelligence), Jade (+3 Vitality) and Topaz (+3 Agility). Two distinct gems form one of six runes. R recovers both gems for free. Recycling returns gems as well. Regular enemies have an 8% chance to drop a gem; bosses always drop one. |
| **C** | Codex | Switch pages with Enter to view career records, eight achievements, enemy and boss kills, and the gear collection by rarity. |

## Difficulty

Select a difficulty in the main menu with a click, **← / →**, or **1–4** before pressing **Enter**.

| Key | Difficulty | Enemy damage | Enemy HP |
|---|---|---:|---:|
| 1 | Easy | 65% | 82% |
| 2 | Intermediate (default) | 100% | 100% |
| 3 | Hard | 121% | 114% |
| 4 | Very Hard | 137% | 121% |

These multipliers apply to regular enemies and bosses. The Underworld adds its 25% increase on top of the selected difficulty. Hero stats are independent of difficulty. Enemy HP values below are for Intermediate.

## Heroes

Each pair shares combat stats, reach, timing and hit effects. The second row has its own weapons and animations. The kit names in parentheses also appear in the test results.

| Keys | Mechs (kit) | HP | Weapon | Special |
|---|---|---:|---|---|
| 1 / 6 | Magic / Summoner (Magician) | 100 | Arc bolt / Wisp bolt | Frost nova / Spirit bind |
| 2 / 7 | Stealth / Berserker (Cutpurse) | 100 | Twin knives / Horn claws | Blade spin / Rage vortex |
| 3 / 8 | Sentinel / Warrior (Knight) | 150 | Greatsword / Wing blade | Shield bash / Meteor cleave |
| 4 / 9 | Monnik / Drifter (Monkey) | 95 | Bamboo staff / Talon | Tail sweep / Dune cyclone |
| 5 / 0 | Sniper / Engineer (Mech) | 125 | Rail cannon / Rivet gun | Ion lance / Plasma drill |

## Controls and campaign

1. **Movement.** Use WASD or the arrow keys. Press **P** to pause. While paused, **P** or **Esc** resumes the current run, including in the Underworld. The pause screen shows base stats, permanent bonuses and totals, excluding walking speed and temporary effects.
2. **Attacks.** Hold **Space** for basic attacks. Press **N** for a special and **M** to dodge.
3. **Campaign.** Junkyard Sea → Ravine Outpost → Crystal Badlands → Toxic Flats → Frozen Expanse → Scrap City → Skyport → Bandit Fortress → Arcane Spire → Volcanic Fields. Each map has its own melee and ranged monsters. Enemy HP starts at 60 and rises by 4 per level to 96. Detection range, speed, attack frequency and damage also increase. Defeat all enemies and enter the gate.
4. **Combat.** Move with WASD or arrows. Your hero faces the last movement direction. Hold Space to attack the closest enemy in range. Press N for your hero's special attack. The world shakes for eight frames while the status bars stay still. When wounded, approach green drops: they accelerate toward you within 86 world units and restore up to 15 HP.
5. **Dodge.** Tap M to dash in your movement direction or away from the nearest enemy when stationary. You are immune for 8 ticks, with a 1.5 second cooldown.
6. **Rewards.** After levels 1–9 press 1 (+25 max HP), 2 (+2 HP per second), 3 (+20% basic attack speed), or 4 (+25% basic and special damage). Bonuses stack additively. Levels start at full health. In level 10 defeat the Divine Vampire (1,440 HP) to win directly after its death animation. R restarts with all earned bonuses.
7. **Retry.** After a normal defeat, R retries the current level with earned upgrades. In guest mode, Enter returns from defeat or final victory to selection; Esc returns to login. Selecting a guest character starts fresh. Career pilots return to the hangar with Enter.

Press **P** to pause or resume, including bonus timers. Each level spans 2,400 world units. Pit counts from level 1 to 10: 0, 1, 3, 6, 2, 0, 7, 1, 9, 0. The camera follows gradually without zooming. A unicorn flashes across the screen on the fifth kill of each level.

**Underworld.** Falling into a pit sends you to a separate arena with six enemies. They have 25% more HP and deal 25% more damage than monsters on the current level. Defeat them and press Enter to return near the pit at full health with your progress intact. If defeated here, Enter or Esc returns to the guest menu or career hangar; there is no retry.

## Loot and specials

Health pickups and their shadows fade away over three seconds. Speed pickups do not expire on the ground.

Defeat Crystal Lynx, the cyborg cat (816 HP), at the end of level 3 to earn a mouse companion for the rest of the run. Frost Lantern, a pumpkin mech (684 HP), guards the middle of level 5. The Divine Vampire rules the Volcanic Fields. All three bosses use 16 projected headings, matching silhouette shadows and individual health bars. Every third unicorn stops mid-screen for a glittery fart, then covers its mouth with a hoof.

Each glitter fart rolls once: 25% magnet (+30% pickup radius and +20% pull speed), 25% potion (+5% hero size and basic/special reach), 25% glitter poop, 25% nothing. Magnets and potions stack additively until a new hero is selected. Glitter poop stays on the ground until stepped on. Its boot stains and the new streaks they leave diminish over 33 walking steps. Standing still and dodging do not use steps.

Blade Spin, Rage Vortex, Tail Sweep and Dune Cyclone follow the hero and hit each enemy once per cast. Other specials stay where they were cast. Floating damage rounds to the nearest integer (halves up) without changing combat calculations. Numbers rise above enemies in gold and above the hero in red, staying opaque for 0.5 seconds and fading for 0.5 seconds. Heroes step in proportion to distance traveled. Monsters face their target and cast silhouette shadows. Hills and dips are visual and do not change movement speed.

Each kill independently has a 17% chance to drop a golden lightning bolt alongside healing loot. Even at full HP, each bolt adds 15% walking speed for 60 seconds. Bonuses carry into the next level and expire separately. The HUD shows the total bonus and time until the next expiration.

Every kill also rolls a separate 5% chance for a feathered shoe. Each shoe adds 8% of base dodge distance and 5% of base walking speed until a new hero is selected. Two shoes give 116% distance and 110% walking speed. Bolts and shoes add their percentages to the same base walking speed.

Floating green crosses heal Summoner and Drifter; green wrenches repair the other mechs. The gate turns green and opens when the last enemy falls in levels 1–9.

The Cutpurse's third consecutive basic hit on the same enemy deals 50% bonus damage. The Knight stuns in a 140° forward arc for 1.1 seconds. The Monkey pushes enemies back and staggers them for 0.8 seconds. The Mech pierces all targets in a 300-unit lane. Aim the Knight and Mech specials with the last movement direction; the arrow near the hero shows the aim before casting.

## Settings

Click Settings or press S on the guest login screen. Click an action or press 1–7, then press a letter, digit, arrow, Shift or Space. Occupied keys swap actions. Unassigned arrows remain movement shortcuts. Esc cancels a pending change or returns to the menu. R restores defaults when not listening for a key. Bindings are saved locally when browser storage is available.

## Testing

From the project directory, run either check in Firefox:

```sh
firefox "file://$PWD/index.html#test"
firefox "file://$PWD/index.html#balance"
```

The smoke test checks all ten mech selections, plays all ten levels with each combat kit and checks controls, combat, loot, upgrades, and the Underworld. It also checks career progression, independent slots, equipment, construction, checkpoint restoration and saving mid-encounter using isolated in-memory storage. A green **PASS** screen lists the checks; a red **FAIL** screen identifies the failed check. Remove the URL fragment and reload to play.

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
