# Changelog

## v0.2.5

- Update three bundled dependencies for security advisories: `shell-quote` (used by `play-sound`), `fast-uri` (used by `conf` through Ajv) and `semver` (used by `conf`). CrashCue never feeds them outside input. `shell-quote` only checks that fixed audio-player names exist on macOS and Linux, and `conf` is used without a schema or migrations, so the Ajv and `semver` code paths are not exercised. The updates keep the shipped copies current.
- Fix `--debug-cli-check`: it is now only honoured before `run`. After `run` it reaches the child command like any other argument.
- Update development dependencies within their ranges (`npm audit fix`).
- The VS Code extension is unchanged and stays at 0.2.4.

## v0.2.4

- Fix production CLI packaging and relative asset path resolution in powershell.ts and gitbash.ts.
- Correct relative filesystem-based imports to workspace-resolved package names for stable bundling.
- Gracefully handle CLI execution errors (ENOENT) in VS Code extension startup.
- Fix clean-checkout builds: the CLI bundle now resolves `@crashcue/notifier`, `@crashcue/shared-assets` and `@crashcue/shared-config` from their sources, so no prior package build is needed.
- Make the packaging check find the installed package under both `node_modules` (Windows) and `lib/node_modules` (macOS/Linux).
- Fix `crashcue run` quoting on Windows: the command now runs as one shell string, so `crashcue run cmd /c exit 3` returns 3 and arguments with spaces or quotes arrive intact. This also removes Node's DEP0190 warning.
- Pass every flag after the command through to it: `crashcue run npm --version` now prints npm's version instead of crashcue's. `crashcue run -- <command>` also works, and `crashcue run --help` still shows crashcue's own help.
- Declare the `crashcue.muted` setting in the VS Code extension so it shows up in Settings.
- Fix `crashcue --version`, which printed `unknown` from the bundled CLI.
- Write real READMEs for the npm and Marketplace pages.
- Remove the release workflow; releases are published manually.

## v0.2.3

- Make CLI npm installs fully self-contained by removing monorepo-only package dependencies.
- Bundle notifier runtime assets into its dist output and simplify asset resolution.
- Remove npm workspace flag usage from scripts/CI to prevent environment-specific failures.
- Stabilize VSCode extension CI by fixing VSIX path normalization and adding minimal `vscode` type shims for root tests.
- Add/strengthen packaging guards to prevent runtime imports of internal assets packages.

## v0.2.2

- Split CI into CLI and VSCode Extension workflows with hardened smoke tests and regression guards.
- Add tag-driven release workflow with version synchronization checks for npm + VSCE publishing.
- Ensure packaging remains self-contained (no workspace assumptions, no runtime shared-assets imports).

## 0.2.0 — Self-Contained Distribution Refactor

### Added

- Fully bundled CLI distribution
- Zero runtime dependency on internal packages
- Deterministic asset resolution
- Stable global install behavior
- Voluntary sanitized diagnostic report via `crashcue doctor --report`
- No telemetry, no data collection
- Fully isolated VSCode extension VSIX packaging (no workspace traversal)

### Changed

- Removed registry dependency on @crashcue/\*
- Simplified asset resolver logic
- Improved packaging reliability
- CI builds the VSCode extension outside npm workspaces

### Fixed

- Global install failing due to registry resolution
- Inconsistent shared-assets resolution
- Workspace-only dependency leakage
- VSCode extension packaging including parent directories and sibling packages

## v0.1.1 — 2026-03-02

### Changed

- Switched to bundled CLI for stable npm distribution
- Windows-only support (macOS/Linux planned)
- WAV-only audio playback for native reliability

### Fixed

- Resolved workspace module resolution issues
- Fixed global install failures
- Fixed CI asset verification

### Added

- **Sound Customization**: New `crashcue config` command to manage settings.
  - `crashcue config sound <path>`: Set a custom WAV file.
  - `crashcue config show`: Display current configuration.
  - `crashcue config reset`: Reset to defaults.

### Changed

- **Build System**: Switched from `tsc` project references to `esbuild` for the CLI artifact.
- **Logging**: Removed debug logging and log files from production builds.
- **Documentation**: Updated README with correct configuration commands.

## v0.1.0 — 2026-03-01

### Changed

- Windows audio playback now exclusively supports `.wav` files
- Removed Windows MP3 playback logic
- Replaced Windows Media Player invocation with native SoundPlayer
- Playback now silent and windowless on Windows
- Default asset changed to `.wav` for cross-platform consistency
- Added native PowerShell playback script `native-windows.ps1`
- Updated CLI to prefer native PowerShell execution for `.wav` files on Windows
- Added manual profile integration guidance for zero-overhead monitoring

### Added

- Windows-aware audio playback (.wav native, .mp3 fallback)
- `crashcue` CLI: `run`, `test`, `install`, `uninstall`, `doctor`, `status`, `config`
- `crashcue-notify` notifier CLI
- PowerShell integration installer and safe snippets
- VSCode extension (workspace-level settings + play/mute/test commands)
- Shared config system with precedence (workspace > global > defaults)
- Default asset: `assets/faahhhhhh.wav`
- Strict Jest coverage enforcement and cross-platform CI
