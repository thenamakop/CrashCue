<p align="center">
  <img src="https://raw.githubusercontent.com/thenamakop/CrashCue/master/assets/CrashCue_Banner_img.png" alt="CrashCue: audible terminal failure notifications" width="720">
</p>

# CrashCue for VS Code

[![Marketplace](https://img.shields.io/visual-studio-marketplace/v/thenamakop.crashcue-vscode?style=flat-square)](https://marketplace.visualstudio.com/items?itemName=thenamakop.crashcue-vscode)
[![npm](https://img.shields.io/npm/v/crashcue?style=flat-square&label=cli)](https://www.npmjs.com/package/crashcue)

This extension plays a sound when a VS Code task fails, so you can look away from a long build and still hear when it breaks.

It needs the CrashCue CLI. The extension just calls `crashcue test` whenever a task exits with a non-zero code.

## Setup

1. Install the CLI:

   ```bash
   npm install -g crashcue
   ```

2. Install this extension from the Extensions view (search for "CrashCue"), or run:

   ```bash
   code --install-extension thenamakop.crashcue-vscode
   ```

3. Run a task (Terminal → Run Task…). When it fails, you hear the sound.

If `crashcue` is not on your PATH, the extension shows a warning with the install command.

## What it covers

It reacts to VS Code tasks, such as the ones in `tasks.json` or your npm scripts run from the task picker. For commands you type yourself in a terminal, use `crashcue run <command>` or `crashcue install` from the CLI. See the [CLI README](https://www.npmjs.com/package/crashcue).

## Mute

Silence the extension without uninstalling it by adding this to your `settings.json`:

```json
{ "crashcue.muted": true }
```
## Links

- Source and issues: https://github.com/thenamakop/CrashCue
- CLI on npm: https://www.npmjs.com/package/crashcue

MIT licensed. Made by Maulik Gupta.
