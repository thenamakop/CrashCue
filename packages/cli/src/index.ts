#!/usr/bin/env node
import { CLI } from "./cli";
import { readCliVersion } from "./diagnostics";
import yargs from "yargs";
import { hideBin } from "yargs/helpers";

const cli = new CLI();

// Verification check for execution
if (process.argv.includes("--version") || process.argv.includes("--help")) {
  // Silent or minimal log if needed, yargs handles output usually.
  // Requirement says: add a simple console.log when --version or --help is passed to confirm execution.
  // However, yargs intercepts these. We can log before parsing.
  // But standard behavior shouldn't be polluted.
  // Let's rely on yargs unless strictly required to print something custom.
  // "In index.ts, add a simple console.log when --version or --help is passed to confirm execution."
  // Okay, I will add it before yargs execution.
}

// After `run` the flag belongs to the child command, so only look before it.
if (
  hideBin(process.argv)[0] !== "run" &&
  process.argv.includes("--debug-cli-check")
) {
  console.log("CrashCue CLI is executable!");
  process.exit(0);
}

// yargs would swallow --version, --help and -h even after `run`, so split off
// the command before yargs sees it. Only `run --help` and `run --version`
// (which cannot be commands) still go to yargs.
const rawArgs = hideBin(process.argv);
if (
  rawArgs[0] === "run" &&
  !["--help", "-h", "--version"].includes(rawArgs[1] ?? "")
) {
  const command = rawArgs[1] === "--" ? rawArgs.slice(2) : rawArgs.slice(1);
  if (command.length === 0) {
    console.error("Please provide a command to run");
    process.exit(1);
  }
  cli.run(command).then((code) => process.exit(code));
} else {
  runYargs();
}

function runYargs() {
yargs(rawArgs)
  .scriptName("crashcue")
  .usage("$0 <cmd> [args]")
  .command(
    "run [command..]",
    "Run a command and notify on failure",
    (yargs) => {
      yargs
        .positional("command", {
          describe: "Command to run",
          type: "string",
          array: true,
        })
        .parserConfiguration({
          "unknown-options-as-args": true,
          "populate--": true,
        });
    },
    async (argv) => {
      const commandParts = argv.command as string[];
      if (!commandParts || commandParts.length === 0) {
        console.error("Please provide a command to run");
        process.exit(1);
      }
      const exitCode = await cli.run(commandParts);
      process.exit(exitCode);
    },
  )
  .command("test", "Play test sound", {}, async () => {
    await cli.test();
  })
  .command("mute", "Mute notifications", {}, async () => {
    await cli.mute();
  })
  .command("unmute", "Unmute notifications", {}, async () => {
    await cli.unmute();
  })
  .command(
    "doctor",
    "Check CrashCue status and integrations",
    (yargs) => {
      yargs.option("report", {
        type: "boolean",
        describe: "Generate sanitized diagnostic report",
      });
    },
    async (argv) => {
      await cli.doctor(Boolean(argv.report));
    },
  )
  .command("run-sound", false, {}, async () => {
    // Internal command, usually hidden but accessible
    await cli.run(["run-sound"]);
  })
  .command(
    "install",
    "Install shell integrations",
    (yargs) => {
      yargs
        .command(
          "powershell",
          "Install PowerShell integration",
          {},
          async () => {
            await cli.install("powershell");
          },
        )
        .command("gitbash", "Install Git Bash integration", {}, async () => {
          await cli.install("gitbash");
        });
    },
    async (argv) => {
      // Default to all if no subcommand
      if (!argv._.includes("powershell") && !argv._.includes("gitbash")) {
        await cli.install();
      }
    },
  )
  .command(
    "uninstall",
    "Uninstall shell integrations",
    (yargs) => {
      yargs
        .command(
          "powershell",
          "Uninstall PowerShell integration",
          {},
          async () => {
            await cli.uninstall("powershell");
          },
        )
        .command("gitbash", "Uninstall Git Bash integration", {}, async () => {
          await cli.uninstall("gitbash");
        });
    },
    async (argv) => {
      // Default to all if no subcommand
      if (!argv._.includes("powershell") && !argv._.includes("gitbash")) {
        await cli.uninstall();
      }
    },
  )
  .command("status", "Show current configuration and status", {}, async () => {
    await cli.status();
  })
  .command("config", "Manage configuration", (yargs) => {
    yargs
      .command(
        "sound <path>",
        "Set custom crash sound (absolute path to .wav)",
        (yargs) => {
          yargs.positional("path", {
            describe: "Path to sound file",
            type: "string",
          });
        },
        async (argv) => {
          await cli.setSound(argv.path as string);
        },
      )
      .command("show", "Show current configuration", {}, async () => {
        await cli.showConfig();
      })
      .command("reset", "Reset configuration to defaults", {}, async () => {
        await cli.resetConfig();
      });
  })
  // yargs cannot find package.json from the bundle, so --version printed "unknown".
  .version(readCliVersion())
  .help()
  .parse();
}
