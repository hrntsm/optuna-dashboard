# Building the Dashboard wheel for Tunny

The base is Optuna Dashboard v0.21.0 (`fa6ecb50`). The upstream-facing branch `codex/named-constraints-optuna-51` (`f0f7e15f`) contains the API and trial table changes. The independent fix on `codex/dashboard-hitl-completion` (`23f4b2c2`, based on upstream `d654b77d`) handles HTTP 204 after evaluation and keeps infeasible trials out of live best results. Both fixes are separate from the offline viewer and packaging on `whl-for-tunny`.

The API returns `constraint_names` in the same order as the existing numeric `constraints` array. Optuna 5 supplies the values through `FrozenTrial.constraints` and selects the feasible best trials through `Study.best_trials`. Legacy arrays use string indices. The wheel does not create or require application-specific Journal attributes. Opening a Journal does not enforce a read-only policy. Use a copy when testing changes to archived data.

The second development build for Tunny 1.6.0 uses Python package version `1.6.0.dev2`. It carries the 3DM, STL and OBJ viewer and serves the Rhino decoder from the local Dashboard. The content security policy allows the decoder to create a blob worker.

## Build on Windows

Use a clean checkout with Node.js, Corepack, and Python. The build was checked with Node.js 24.23.0 and CPython 3.14.10. The repository pins pnpm in `package.json`.

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm --filter @optuna/types run build
corepack pnpm --filter @optuna/storage run build
corepack pnpm --filter @optuna/react run build
corepack pnpm --filter @optuna/optuna-dashboard run type-check
$env:NODE_ENV = 'production'
corepack pnpm --filter @optuna/optuna-dashboard run build
$env:SOURCE_DATE_EPOCH = '315532800'
python -m pip install build==1.6.1 setuptools==84.2.1 wheel==0.48.0
python -m build --wheel --no-isolation
Get-FileHash dist/optuna_dashboard-1.6.0.dev2-py3-none-any.whl
```

## Verify before bundling

Install the exact wheel in an isolated environment with the deployment dependencies, then run `python -m pip check` and `optuna-dashboard --version`. Check the SHA-256 of the finished archive when updating the downstream lock.

Test `--from-config` with a temporary Journal containing legacy and named constraints. Verify the trial table by name, check feasible best trials and an all-infeasible study, then complete a trial with preassigned constraints with a slider. Check that the UI shows completion without an error and that the best trial badges match the API before and after reloading for both single and multiple objectives. Restart the server on the same port. Open a 3DM artifact with external requests blocked and verify both the preview and enlarged view. The local server must provide `/static/rhino3dm/rhino3dm.js` and `/static/rhino3dm/rhino3dm.wasm`.
