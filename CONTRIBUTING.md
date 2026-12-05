# Contributing

This is a research portfolio project. Contributions that improve scientific clarity, reproducibility or accessibility are welcome.

## Before opening a pull request

```bash
uv run pytest
uv run ruff check .
uv run mypy src
cd dashboard && pnpm typecheck && pnpm build
```

## Principles

- Keep real, literature-derived, synthetic and illustrative evidence visibly separate.
- Do not add real patient data, PHI or employer data.
- Do not redistribute copyrighted PROMIS or EQ-5D item text.
- Document any change to the endpoint taxonomy, the DGP or the SAP.
- Report negative results rather than hiding them.
- Add a test or a reproducible artefact for every new claim.

## Commit style

Conventional commits are appreciated: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
