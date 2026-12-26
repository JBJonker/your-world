# Balance

Ordinary ranged enemies aim at the hero's position six ticks ago and their projectiles deal 85% of the district's normal bolt damage. Boss projectiles are separate. Sky Falcon's attacks deal 110% of their usual damage.

Use `data/balance.js` for difficulty, movement, cooldowns, Energy, talent costs, facility prices and tier scaling. Timers in simulation ticks use 30 ticks per second. Energy costs are indexed by module, with the signature special last.

Chassis values live in `data/mechs.js`; boss life and attack tuples in `data/districts.js`. `start` in `src/world/stages.js` applies district and tier scaling. `salvage` in `src/items/equipment.js` handles kill rewards.

Compare `#balance` before and after combat edits: five kits × three districts × three encounter types × twelve placements. Compare wins, time and remaining HP. The dummy boss does not exercise attack warnings; use `#test` for real encounters. Keep expected values independent of tuning constants.

## Fixed NG+ estimate

Clearing both routes and each boss once gives 12,330 XP (rank 31, 90 attribute points), excluding pits and sorties. Model nine rewards as four damage, two attack speed, two health and one regeneration. Assume combined attributes including equipment and talents of 35 Power, 20 Intelligence, 30 Agility and 20 Vitality, with one Med Bay tier.

- Average `(hit/delay × 2.35 × 1.55 + power/90 × 2.20) / (hit/delay + power/90)` over the five kits: 3.403× output.
- Average `(base HP + 50 + 30 + 40 + 5) / base HP`: 2.130× health.

Round the increases to +240% HP and +110% damage per tier, additive against base. This is a representative build estimate, not player telemetry. It excludes healing, crits, conditional perks and temporary pickups. No runtime power calculation.
