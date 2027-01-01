# AGENTS.md - vtherm_pellet_stove

Instructions for every AI coding or review agent working in this repository.

## Start of a session

- Read the task and existing repository state before changing files.
- Read the relevant OpenSpec material before any behavioural change:
  - `openspec/specs/` for current requirements;
  - `openspec/changes/` for active changes;
  - `openspec/observations.md` for known limitations;
  - `openspec/README.md` for repository conventions.
- Use the existing OpenSpec workflow for new behaviour or bug fixes that change
  observable or configurable behaviour.
- Do not modify internal Home Assistant storage, a VTherm checkout or the
  pellet stove itself during software verification.

## Mandatory specification workflow

Code and specifications must evolve together.

For a bug fix or feature that changes behaviour:

1. Confirm the affected capability and existing requirements in
   `openspec/specs/`.
2. Create or update an OpenSpec change under `openspec/changes/<change-name>/`
   with proposal, spec delta, design when needed, and tasks.
3. Keep OpenSpec prose in French and structural headings and `SHALL`/`MUST`
   keywords in English. Follow the language of each documentation file.
4. Define acceptance scenarios for the changed behaviour, including Celsius,
   Fahrenheit or other unit boundaries when temperature is involved.
5. Implement only after the change scope is agreed.
6. Update or create focused tests together with the implementation.
7. Run the relevant OpenSpec and code validation commands.
8. Sync or archive the change using the appropriate OpenSpec workflow; do not
   leave a main spec unchanged when a merged behaviour change has been
   accepted.

Documentation-only fixes do not require a change. Pure refactors with no
observable behavioural change do not require a spec update. When uncertain,
check first rather than silently adding or changing requirements.

## Repository conventions

- User-facing conversation: French.
- Code, comments, commit messages and agent instructions: English.
- OpenSpec prose: French. Project documentation: preserve each file's language.
- English and French user documentation must describe the same behaviour.
- Update translations when labels or configuration text change.
- Preserve public entity IDs, unique IDs and stored configuration keys unless
  the task explicitly requires a breaking migration.
- Use the existing constants, helpers and test patterns; avoid private VTherm
  modules and direct `.storage` edits.
- Temperature values are stored internally according to existing specifications;
  do not mix absolute temperatures and temperature intervals during conversion.
- Software decisions are not physical guarantees. Never claim that a software
  state proves flame, shutdown, ignition or hardware safety.

## Python and Home Assistant

- Integration code is in `custom_components/vtherm_pellet_stove/`.
- Pure regulation components are under `custom_components/vtherm_pellet_stove/pellet/`.
- Handler, config flow, sensor and WebSocket code follow the Home Assistant
  integration patterns already used in this repository.
- Keep blocking work out of async paths.
- Preserve hysteresis, safety priorities, cycle guards and persisted state unless
  the spec and implementation intentionally change them.
- Add tests for boundary values and unit conversions where those behaviours
  differ.

## UI

- UI source is in `ui/src/`; tests are in `ui/test/`.
- Keep the dashboard WebSocket contract synchronized with Python code.
- Update TypeScript types and Vitest coverage for changed fields or responses.
- Use the repository SDK APIs rather than inventing a second integration contract.

## Tests and validation

Use the smallest relevant test command first, then expand.

```bash
rtk proxy python -m pytest tests/test_<topic>.py -q
rtk proxy python -m pytest tests -q
rtk proxy openspec validate <change-name> --strict --no-interactive
cd ui && npm test -- --run
cd ui && npm run typecheck
cd ui && npm run build
```

For the CI-equivalent Python suite:

```bash
rtk proxy python -m pytest \
  -qq \
  --timeout=9 \
  --durations=10 \
  -n auto \
  -o console_output_style=count \
  -p no:sugar \
  tests
```

Do not report a test as passing unless it was actually executed successfully.
Report unavailable dependencies or environment limitations explicitly.

## Git and changes

- Prefer non-interactive Git commands and always use `git --no-pager`.
- Inspect `git status` and the relevant diff before editing.
- Do not commit, push, force-push, rebase, amend or create a release unless the
  user explicitly requests it.
- Keep changes surgical and preserve unrelated work.
- Review the complete diff of the task before finishing.
- Do not add generated files or temporary test worktrees to the repository.

## Completion checklist

Before completing a behavioural change:

- [ ] OpenSpec requirements and active changes were consulted.
- [ ] The change scope is represented in OpenSpec before implementation.
- [ ] Code, tests, docs and translations agree on the behaviour.
- [ ] Relevant Python and UI validations were run or their environment blocker
      was reported.
- [ ] The final diff was reviewed.
- [ ] Existing behavior outside the scope was not changed unintentionally.
