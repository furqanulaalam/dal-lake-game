# Repository Guidelines

## Project Structure & Module Organization
This repository is currently a minimal scaffold with no application code checked in yet. Keep the top level uncluttered and group new work by purpose:

- `src/` for runtime code
- `tests/` for automated tests
- `assets/` for images, audio, or static game content
- `docs/` for design notes, ADRs, or contributor-facing documentation

Prefer small, focused modules. Example paths: `src/game/loop.ts`, `src/ui/Hud.tsx`, `tests/game/loop.test.ts`.

## Build, Test, and Development Commands
No build system is configured in this checkout yet. When introducing tooling, expose a small, predictable command set and document it here. Expected local workflow:

- `git status` to confirm your working tree before and after changes
- `rg "<term>"` to search code quickly
- `find . -maxdepth 2 -type f` to inspect the current file layout

If you add a package manager or task runner, prefer standard entry points such as `npm test`, `npm run dev`, or `make test`.

## Coding Style & Naming Conventions
Use 2-space indentation for Markdown, JSON, YAML, and frontend code unless the formatter for the chosen stack enforces something else. Use descriptive names:

- directories and non-class files: `kebab-case`
- classes and components: `PascalCase`
- functions, variables, and test helpers: `camelCase`

Adopt an automated formatter and linter with the first language/runtime added to the repo, and commit its config alongside the code.

## Testing Guidelines
Place tests under `tests/` or next to the code only if the selected framework strongly prefers co-location. Match test filenames to the target module, such as `loop.test.ts` or `hud.spec.ts`. Add at least one happy-path and one failure-path test for each new feature or bug fix.

## Commit & Pull Request Guidelines
This workspace does not include visible Git history, so no established commit pattern can be inferred here. Use short, imperative commit subjects such as `Add player movement system` or `Fix collision bounds`. Keep commits focused on one change.

Pull requests should include a concise summary, testing notes, and screenshots or recordings for UI/gameplay changes. Link related issues when available and call out any follow-up work explicitly.

## Configuration Notes
Do not commit secrets, local save data, or generated binaries without a clear reason. Keep environment-specific settings in ignored local config files and document required variables in this guide once they exist.

## Thought Logs
Store prompt logs in `thoughts/` as one JSON file per prompt. Use a stable, sortable filename such as `thoughts/2026-03-10T23-05-50+0530.json`. Each file must contain exactly these top-level keys:

- `prop`: the user prompt text
- `thought`: a short public summary of the approach taken
