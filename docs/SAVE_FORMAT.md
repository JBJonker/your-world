# Save compatibility

`autoScrap` is a per-pilot boolean array indexed by rarity, Common through Divine. Missing arrays default to all false. Portable checkpoints include the choices.

`YourWorld.keys.v3` stores ten bindings, including three module slots. Older v2 or v1 records keep their seven bindings and receive available keys for the slots. `YourWorld.career.v1.` plus the zero-based slot index identifies each of twelve pilot records. `YourWorld.vault.v1` is shared. Keep numeric gear, talent, chassis and module indices stable.

In `src/storage/saves.js`, `snapshot` packs the encounter and `deploy` restores it. Preserve references to enemies and remaining timers across serialization. A suspended surface can contain a legacy road boss: retain its original gate. `checkpoint` exports portable progress rather than live combat; import restarts the stage.

Update `validPilot` and `extendPilot` together. Accept missing legacy fields, default them before use and test old and new records. Vault transfers can leave a pending slot write; resolve it before a newer save. Exercise recovery using `tests/career.js` only with synthetic storage.

Movement is attribute index 8. Pad old seven- or eight-entry point lists with zeros. Live runs store one `hasteUntil` timestamp and `hastePercent`; old timer arrays are merged at load. `carry.shoes` may be fractional after NG+ and measures dodge only. Halve it on explicit NG+ selection, never on resume.

`gearBudget` records the district, regular drop count and boss drop flag. It survives retries and checkpoints. Sorties temporarily swap it out with the campaign. Older saves start counting at the next kill. Existing encounters keep saved boss HP; newly spawned bosses use the current table.
