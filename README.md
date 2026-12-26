# Your World

**Current release: v0.4.0** · [Changelog](CHANGELOG.md)

Your World is an offline, single-player action RPG. Choose one of ten illustrated mechs, fight through ten districts, and defeat the Divine Vampire. Falling into a pit gives you one chance to fight your way back from the Underworld.

## Quick start

Open `index.html` in Firefox, or run these commands on Linux:

```sh
git clone https://github.com/JBJonker/your-world.git
cd your-world
firefox index.html
```

Keep `index.html` together with `assets/`, `css/`, `data/`, `src/` and `tests/`. No build, local server, account, or internet connection is needed to play. A 1600×960 canvas renders the 800×480 logical playfield at double density. Terrain is cached. The 20 regular enemy designs use 16 headings with a shared cache of up to 80 rendered frames and shadows. The simulation runs at 30 updates per second.

For a single portable file, run `python3 tools/build.py` and copy `dist/YourWorld.html`. Export your career before changing file locations: browser storage may differ by URL. See [Architecture](docs/ARCHITECTURE.md) for the source map and build conventions.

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

**Portable backup:** In the hangar press **E** to export a JSON checkpoint before moving the game, switching profiles or clearing browser data. Press **I** on an empty archive slot to import. A portable checkpoint restarts the current stage on the surface, retaining the pilot, gear, upgrades, companion and permanent pickups. Temporary effects and in-progress combat are local-save only.

### Progression

- Defeat enemies to earn scrap and XP. Each pilot level up to 100 grants +1 max HP and three points to distribute among Power, Intelligence, Vitality, Agility, Precision, Engineering, Luck, Energy and Movement. In Attributes press **9** for +0.5% base walking speed per point. Movement also rolls on equipment and can be forged.
- Specials, modules and dodges require Energy and a ready cooldown. You start with 80 Energy and recover 6/s. The signature special costs 56; active modules cost 44–76 and dodges cost 25. Basic attacks are free. Each Energy point grants +3 Energy and +0.15/s. Energy can roll on gear and be upgraded in the forge. The Eclipse two-piece bonus includes +4 Energy.
- Gear goes directly into cargo. Each completed district drops **1–3 items** in total. Regular enemies have a 2% base chance, increased by Luck, with at most two drops shared across both routes, retries and Underworld fights. One drop is reserved for the boss (Rare or better). Ten mounting positions accept randomized parts from Common through Uncommon, Rare, Epic, Legendary, Mythic and Divine. Legendary and higher parts grant healing on kill, extra boss damage or extra scrap. Identical perks do not stack.
- **Equipment → X (Auto-scrap):** click a rarity or press **1–7** to toggle automatic recycling for new drops, including boss gear. All seven start off. Choices save per pilot. Selected drops pay the usual scrap value before cargo checks and still count in the Codex. Existing items, crafted parts and Vault transfers are unaffected.
- Cargo starts at 24 parts. When full, a better drop replaces the lowest rarity in cargo; otherwise the new part is recycled. Installed gear is never auto-recycled.
- Regular kills pay 1 scrap and bosses pay 7.5. Recycling pays 2/4/6/8/10/12/14 scrap by rarity. Reaper adds 0.5 per kill. Existing balances are retained.
- Each facility has ten tiers costing 90, 255, 540, 720, 930, 1170, 1440, 1740, 2070 and 2430 scrap. Each Cargo Bay tier adds eight slots, Med Bay adds five max HP, Salvage Rig gives 0.5 extra scrap per kill and Reactor adds 10 Energy and 0.5 Energy/s.
- Choose a district reward to dock before the next mission. Normal defeats allow retries. Losing in the Underworld ends the run and resets district bonuses and pickups. Pilot XP, attributes, gear, scrap and buildings survive. Victory unlocks another run with earned powers.

### After victory

Enter the gate in 10.3, then press **Enter** to choose a new campaign with the same pilot and powers. **R** gives a normal replay with half the kill XP, talent XP, kill scrap, regular drop chances and sortie gems. Boss gear and gems remain guaranteed, with three materials instead of five. **N** starts New Game+ with full rewards. Each cleared tier unlocks the next, up to +5. Each tier adds a fixed **240% of base enemy HP, 110% of base damage and 4% of base speed**. For example, on Normal, NG+1 gives 340% HP and 210% damage, NG+2 gives 580% HP and 320% damage. Difficulty multipliers apply separately. Your build never changes these multipliers. See the [one-time estimate](docs/BALANCE.md).

### Hangar stations

Use the buttons below the mech or the shortcuts below. Select with the mouse or arrows. Existing career slots gain talent points for levels already earned. New records start counting when the slot is upgraded.

| Key | Station | How it works |
|---|---|---|
| **M** | World map | Select a cleared district and press Enter to replay it. Your campaign stays paused, even across saves. Finish for two gems of the displayed type. To abandon a sortie, dock, open the map and press Enter. Underworld defeat on a sortie ends only the sortie. Portable exports always use the campaign district. |
| **T** | Talents | Kills grant separate talent XP, even at pilot level 100. The next point costs 100 + 36n + 2n² XP for n points earned. Press Enter to invest. Each step requires five points in the preceding node of that path. The fourth path improves Energy and efficiency. R refunds all points for 10 scrap. Older pilots keep their earned points; newly locked nodes are refunded automatically. |
| **F** | Forge | Select a mount. Enter crafts a matching part into cargo for 18 scrap. U adds +1 to each attribute of an installed part for 12 scrap, up to three times. R changes its last attribute for 6 scrap. |
| **G** | Gem sockets | Each installed part accepts two gems. Use 1–5 for Ruby (+3 Power), Sapphire (+3 Intelligence), Jade (+3 Vitality), Topaz (+3 Agility) and Opal (+3 Energy). Two distinct gems form one of ten runes. R recovers both gems for free. Recycling returns gems as well. Regular enemies have an 8% chance to drop a gem; bosses always drop one. |
| **C** | Codex | Switch pages with Enter to view career records, twelve achievements, enemy and boss kills, and the gear collection by rarity. |
| **V** | Shared vault | Move a cargo part into or out of 30 shared slots with Enter. Switch sides with ← →, select with ↑ ↓, and page with Page Up/Down. Gems, set membership and upgrades travel with the item. The vault is shared between local pilots in the same browser storage, not included in individual pilot exports. |
| **S** | Specialization | At pilot level 20 pick one of two paths unique to your mech. Choose with ↑ ↓ and confirm with Enter. Switch for free in the hangar. |
| **L** | Active skills | Keep your signature special and equip three modules. Select a module with ↑ ↓ and assign with 1–3. Repair, EMP and Barrier start unlocked. Surge, Drone and Shockwave unlock at pilot levels 3, 5 and 8. Use **Q/E/R** during missions; the HUD shows replacement keys if these are bound to other actions. |
| **D** | Foundry | Select a mount. Spend six local materials with 1–3 to imprint or replace a set on an installed part. R raises rarity by one tier for two of each surface material and three Void Shards. |

### Materials and equipment sets

Surface enemies have a 30% chance to give one material. Districts 1/4/7/10 supply Titanium, 2/5/8 supply Circuits, and 3/6/9 supply Cells. Bosses give five materials. Each Underworld kill awards a Void Shard. Materials are automatically collected and belong to the pilot.

The Codex also recognizes Overclocked (pilot level 50), Grid Master (max all facilities), Night Shift (three Divine Vampire kills) and Beyond (complete NG+1). Existing records count.

One in five ordinary gear drops carries a set. Crystal Lynx drops Citadel, Frost Lantern drops Wildfire, and Divine Vampire drops Eclipse. Bonuses stack at two, four and six installed pieces; identical passive effects do not stack twice.

| Set / material | 2 parts | 4 parts | 6 parts |
|---|---|---|---|
| Citadel / Titanium | +8 Vitality | +12 Engineering | Take 25% less damage below 40% HP |
| Wildfire / Circuits | +8 Power | +12 Agility | Deal 30% more damage to enemies below 25% HP |
| Eclipse / Cells | +8 Intelligence | +12 Precision | Critical hits deal double damage |

## Difficulty

Select a difficulty in the main menu with a click, **← / →**, or **1–4** before pressing **Enter**.

| Key | Difficulty | Enemy damage | Enemy HP |
|---|---|---:|---:|
| 1 | Easy | 75% | 75% |
| 2 | Normal (default) | 100% | 100% |
| 3 | Hard | 150% | 150% |
| 4 | Extreme | 200% | 200% |

These multipliers apply to regular enemies and bosses. The Underworld adds its 25% increase on top of the selected difficulty. Hero stats are independent of difficulty. Enemy HP values below are for Normal.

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

1. **Movement.** Use WASD or the arrow keys. Press **P** to pause. While paused, **P** or **Esc** resumes the current run, including in the Underworld. The pause screen shows base stats, permanent bonuses and totals, including passive walking speed but excluding temporary effects.
2. **Attacks.** Hold **Space** for basic attacks. Press **N** for a special and **M** to dodge.
3. **Campaign.** Junkyard Sea → Ravine Outpost → Crystal Badlands → Toxic Flats → Frozen Expanse → Scrap City → Skyport → Bandit Fortress → Arcane Spire → Volcanic Fields. Each map has its own melee and ranged monsters. Enemy HP starts at 60 and rises by 4 per level to 96. Ranged enemies fire one bullet in districts 1–4, a fan of three in 5–8 and five in 9–10. Detection range, speed, attack frequency and damage also increase. District 8 has a 6% damage reduction across its routes, arena and Underworld. Defeat all enemies and enter the gate.
4. **Combat.** Move with WASD or arrows. Your hero faces the last movement direction. Hold Space to attack the closest enemy in range. Press N for your hero's special attack. The world shakes for eight frames while the status bars stay still. When wounded, approach green drops: they accelerate toward you within 86 world units and restore up to 15 HP.
5. **Dodge.** Tap M to dash in your movement direction or away from the nearest enemy when stationary. You are immune for 8 ticks, with a 1.5 second cooldown.
6. **Rewards.** After districts 1–9 press 1 (+25 max HP), 2 (+2 HP per second), 3 (+20% basic attack speed), 4 (+25% basic and special damage) or 5 (+20 Energy and +1 Energy/s). Bonuses stack additively. Stages start at full health and Energy. Defeat the Divine Vampire (7,200 HP) in 10.3 and enter the final gate to win.
7. **Retry.** After a normal defeat, R retries the current stage with earned upgrades. In guest mode, Enter returns from defeat or final victory to selection; Esc returns to login. Selecting a guest character starts fresh. Career pilots can return to the hangar with Esc.

Press **P** to pause or resume, including bonus timers. Each district contains two 2,400-unit routes and a round boss arena. The second route reverses the terrain and changes enemy and pit placement. Pit counts per route from district 1 to 10: 0, 1, 3, 6, 2, 0, 7, 1, 9, 0. The camera follows gradually without zooming. A unicorn flashes across the screen on the fifth kill of each surface route. Underworld kills never trigger or advance unicorn sightings.

**Underworld.** Falling into a pit sends you to a separate arena with six enemies. They have 25% more HP and deal 25% more damage than monsters on the current level. After the last kill, “Underworld conquered” counts down from 3 to 0. At zero your disabled mech teleports to the current stage's starting point, rises and repairs to full health automatically. Combat is suspended during recovery. Defeated enemies stay defeated. If defeated in the Underworld, Enter or Esc returns to the guest menu or career hangar; there is no retry.

## Loot and specials

Health pickups and their shadows fade away over three seconds. Speed pickups do not expire on the ground.

Arena bosses and their base HP on Normal: Tide Dredger (1,800), Ravine Stinger (2,550), Crystal Lynx (4,080), Toxic Boiler (3,700), Frost Lantern (4,250), Scrap Crusher (4,700), Sky Falcon (5,200), Iron Warden (5,750), Arcane Oracle (6,400) and Divine Vampire (7,200). Defeat Crystal Lynx in 3.3 to earn a mouse companion for the rest of the run. Each boss has a district-specific silhouette, a health bar and a telegraphed attack. Every third unicorn stops mid-screen for a glittery fart, then covers its mouth with a hoof.

The boss name, HP and segmented health bar sit above the bottom controls and career notifications. Only regular enemies and summoned adds have overhead health bars.

### Boss attacks

Boss attack wind-ups are 20% shorter, rounded to the nearest simulation tick.

- **Crystal Lynx:** alternates a wide claw sweep with a longer, narrower slash. The red cone locks onto the ground for 0.73 or 0.60 seconds. Leave the cone or dodge as the advancing line reaches its edge. The cooldown is hidden.
- **Frost Lantern:** fires three rotating waves of 14 embers. Follow one of the two openings, or dodge across a wave. Each ember has a smaller hit area and deals 40% of normal projectile damage. Remaining embers disappear when the boss falls.
- **Divine Vampire:** flies offscreen and cannot be hit in flight. A circle marks a random landing point near your mech. Once marked, the target stays put. You have 15 ticks (0.50 seconds) to escape or time a dodge. The vampire is vulnerable during recovery. Every eight active seconds it can summon a small bionic bat while grounded, up to two at once. Bats drop only healing pickups, award no XP and vanish when the boss dies.

Each glitter fart rolls once: 25% magnet (+30% pickup radius and +20% pull speed), 25% potion (+5% hero size and basic/special reach), 25% glitter poop, 25% nothing. Magnets and potions stack additively until a new hero is selected. Glitter poop stays on the ground until stepped on. Its boot stains and the new streaks they leave diminish over 33 walking steps. Standing still and dodging do not use steps.

Ion Lance and Plasma Drill strike a widening lane up to 300 units ahead. Its base width grows from 76 to 202 units. Aim along the lane to hit several enemies at once.

Blade Spin, Rage Vortex, Tail Sweep and Dune Cyclone follow the hero and hit each enemy once per cast. Other specials stay where they were cast. Floating damage rounds to the nearest integer (halves up) without changing combat calculations. Numbers rise above enemies in gold and above the hero in red, staying opaque for 0.5 seconds and fading for 0.5 seconds. Heroes step in proportion to distance traveled. Monsters face their target and cast silhouette shadows. Hills and dips are visual and do not change movement speed.

Lightning bolts (8.5% base chance) add 15% walking speed. Feathered shoes (2.5% independent chance) add 5% walking speed and 8% dodge distance. Both pickups share one walking-speed timer: the first lasts 15 seconds, each additional pickup adds 10 seconds and stacks its bonus. Remaining time is capped at 60 seconds; a pickup at 57 seconds adds only three seconds but still grants the full speed bonus. For example, two bolts collected five seconds apart give +30% for the remaining 20 seconds. At zero all temporary walking speed expires together. Victory clears temporary walking speed; passive Movement stays. Shoe dodge distance is independent of the timer. A normal replay retains the full shoe bonus; entering NG+ halves the accumulated bonus once (three shoes: +24% → +12%). New shoes still grant +8% each. Other dodge bonuses are unaffected.

Floating green crosses heal Summoner and Drifter; green wrenches repair the other mechs. Each stage's gate turns green when combat ends.

The Cutpurse's third consecutive basic hit on the same enemy deals 50% bonus damage. Sentinel stuns in a 140° forward arc. Warrior’s Meteor Cleave covers 220° and reaches 162.64 units (+7%). Both stun for 1.1 seconds. The Monkey pushes enemies back and staggers them for 0.8 seconds. The Mech pierces all targets in a 300-unit lane. Aim the Knight and Mech specials with the last movement direction; the arrow near the hero shows the aim before casting.

## Settings

Each menu opens a short tutorial. Click a button or press **1** (Got it, close for this visit), **2** (Don’t show again for this menu) or **3** (Disable all tips). Settings → **T** toggles tutorials without clearing individual choices. **Y** restores all tips and turns them on. Preferences are shared by pilots in this browser. P and Esc still resume directly from pause.

Click Settings or press S on the title screen. Click an action or press 1–9 or 0, then choose a letter, digit, arrow, Shift or Space. Module slots 1–3 are rows 8, 9 and 0, with Q/E/R as defaults. The key follows the slot when you equip a different module. Occupied keys swap actions. Unassigned arrows remain movement shortcuts. Esc cancels a pending change or returns to the menu. R restores defaults when not listening for a key. Bindings are saved locally when browser storage is available.

## Testing

From the project directory, run either check in Firefox:

```sh
firefox "file://$PWD/index.html#test"
firefox "file://$PWD/index.html#balance"
```

The smoke test checks all ten mech selections, plays all 30 stages with each combat kit and checks controls, combat, loot, upgrades and the Underworld. It also checks career progression, independent slots, equipment, construction, talent gates, Energy, replay rewards, NG+ scaling, legacy checkpoints and saving mid-encounter using isolated in-memory storage. A green **PASS** screen lists the checks; a red **FAIL** screen identifies the failed check. Remove the URL fragment and reload to play.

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
