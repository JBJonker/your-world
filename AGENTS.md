# Your World

- Communicate in Dutch. Keep source, docs and game text in English.
- Start with `docs/ARCHITECTURE.md` and the relevant subsystem. Skip generated `dist/` and binary assets in code searches.
- Preserve offline `file://` play in Firefox, vanilla JS, Canvas 2D and 30 Hz simulation. Target Linux with 6 GB RAM and integrated graphics. Keep caches bounded.
- Register classic deferred scripts in `index.html`. Avoid new global names that collide across scripts. Keep gameplay changes out of rendering and share calculations with the UI.
- Preserve storage keys and array indices. Add defaults, validation and legacy tests for new fields. See `docs/SAVE_FORMAT.md`.
- Use fresh Firefox profiles and synthetic data. Run `#test` after gameplay changes and `#balance` for combat. Inspect the canvas, not just the exit status. Rebuild and check both pages after manifest changes.
- Keep the README and relevant design, balance and roadmap notes current.
