<p align="center">
  <img src="https://raw.githubusercontent.com/thenamakop/CrashCue/master/assets/CrashCue_Banner_img.png" alt="CrashCue: audible terminal failure notifications" width="720">
</p>

# CrashCue

[![npm](https://img.shields.io/npm/v/crashcue?style=flat-square)](https://www.npmjs.com/package/crashcue)
[![CI](https://img.shields.io/github/actions/workflow/status/thenamakop/CrashCue/ci-cli.yml?branch=master&style=flat-square&label=CI)](https://github.com/thenamakop/CrashCue/actions/workflows/ci-cli.yml)
[![license](https://img.shields.io/npm/l/crashcue?style=flat-square)](https://github.com/thenamakop/CrashCue/blob/master/LICENSE)

CrashCue plays a sound when a command in your terminal fails. I built it because I kept alt-tabbing away from long builds and only finding out minutes later that they had broken.

It is Windows-first (PowerShell 7+), with a Node-based fallback for macOS and Linux that is best-effort. It needs Node 18 or newer, has no telemetry and makes no network calls.

## Install

```bash
npm install -g crashcue
```

Then check that it works. You should hear a sound:

```bash
crashcue test
```

## Use it

Put `crashcue run` in front of any command. If the command exits with a non-zero code, the sound plays. CrashCue returns the command's own exit code, so it is safe to use in scripts.

```bash
crashcue run npm test
crashcue run cmd /c exit 3     # plays the sound, exits with 3
```

To get the sound for every failing command without typing `crashcue run`, install the shell integration:

```bash
crashcue install               # PowerShell and Git Bash
crashcue install powershell    # only PowerShell
crashcue install gitbash       # only Git Bash
```

It adds a small block to your PowerShell profile and `~/.bashrc`. Remove it again with `crashcue uninstall` (also accepts `powershell` or `gitbash`).

## Commands

| Command | What it does |
| --- | --- |
| `crashcue run <command…>` | Run a command and play the sound if it fails |
| `crashcue test` | Play the sound now |
| `crashcue mute` / `crashcue unmute` | Turn notifications off and on |
| `crashcue doctor` | Check the install, the sound file and the shell integrations |
| `crashcue doctor --report` | Print a sanitized report to paste into an issue |
| `crashcue install` / `crashcue uninstall` | Add or remove the shell integration |
| `crashcue status` | Show the current configuration |
| `crashcue config sound <path>` | Use your own sound |
| `crashcue config show` / `crashcue config reset` | Show or reset the configuration |

## Use your own sound

Give it the absolute path to a `.wav` file. On Windows it has to be a `.wav`.

```bash
crashcue config sound C:\Users\you\Music\fail.wav
crashcue config show
crashcue config reset    # back to the default sound
```

## If something is off

`crashcue doctor` tells you whether the sound file is found and whether the PowerShell and Git Bash integrations are installed. If you open an issue, attach the output of `crashcue doctor --report`. It leaves out usernames, paths and environment values.

## Known limitations

`crashcue run` hands your command to the shell as one string, and everything after the command reaches it unchanged, including `--version` and `--help`. On Windows:

- If the program is a `.cmd` or `.bat` file (npm is one), an argument that contains a double quote together with any of `&` `|` `<` `>` `^` `(` `)` or `%` isn't guaranteed to arrive intact. Normal `.exe` programs are fine.
- `%VAR%` expands the way it would in cmd.exe.

## VS Code

There is a companion extension that plays the sound when a VS Code task fails. It uses this CLI, so install this first.
[CrashCue on the Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=thenamakop.crashcue-vscode)

## Links

- Source and issues: https://github.com/thenamakop/CrashCue
- Changelog: https://github.com/thenamakop/CrashCue/blob/master/CHANGELOG.md

MIT licensed. Made by Maulik Gupta.
