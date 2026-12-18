import { spawnSync, execFileSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import pkg from "../package.json";

// Runs the bundled dist/index.js as a real child process, the way npm installs it.
const cliDir = path.resolve(__dirname, "..");
const entry = path.join(cliDir, "dist", "index.js");

jest.setTimeout(60000);

describe("built CLI", () => {
  let home: string;
  let env: NodeJS.ProcessEnv;

  const crashcue = (...args: string[]) =>
    spawnSync(process.execPath, [entry, ...args], { env, encoding: "utf8" });

  beforeAll(() => {
    // Always rebuild so a stale dist/ can never be what gets tested.
    execFileSync(process.execPath, ["build.js"], { cwd: cliDir });
    // Private config dir, muted, so failing children do not play the sound.
    home = fs.mkdtempSync(path.join(os.tmpdir(), "crashcue-built-"));
    env = {
      ...process.env,
      HOME: home,
      USERPROFILE: home,
      APPDATA: home,
      LOCALAPPDATA: home,
      XDG_CONFIG_HOME: home,
    };
    crashcue("mute");
  });

  afterAll(() => {
    fs.rmSync(home, { recursive: true, force: true });
  });

  test("crashcue --version prints the package version", () => {
    expect(crashcue("--version").stdout.trim()).toBe(pkg.version);
  });

  test("crashcue --help shows crashcue's own help", () => {
    expect(crashcue("--help").stdout).toContain("crashcue <cmd> [args]");
  });

  test("crashcue run --help shows the run help", () => {
    const out = crashcue("run", "--help").stdout;
    expect(out).toContain("Run a command and notify on failure");
  });

  test("run node --version prints Node's version, not crashcue's", () => {
    const res = crashcue("run", "node", "--version");
    expect(res.stdout.trim()).toBe(process.version);
    expect(res.status).toBe(0);
  });

  test("run keeps --help and -x for the child", () => {
    // A script file, because `node -e ... -x` would reject -x as a Node option.
    const script = path.join(home, "argv.js");
    fs.writeFileSync(script, "console.log(process.argv.slice(2).join('|'))");
    const res = crashcue("run", "node", script, "--help", "-h", "--version", "-x");
    expect(res.stdout.trim()).toBe("--help|-h|--version|-x");
  });

  test("run -- <command> works and returns the exit code", () => {
    expect(crashcue("run", "--", "node", "-e", "process.exit(3)").status).toBe(
      3,
    );
  });

  test("--debug-cli-check is honoured before run", () => {
    const res = crashcue("--debug-cli-check");
    expect(res.stdout).toContain("CrashCue CLI is executable!");
    expect(res.status).toBe(0);
  });

  test("--debug-cli-check after run reaches the child instead", () => {
    const script = path.join(home, "argv-debug.js");
    fs.writeFileSync(script, "console.log(process.argv.slice(2).join('|'))");
    const res = crashcue("run", "node", script, "--debug-cli-check");
    expect(res.stdout).not.toContain("CrashCue CLI is executable!");
    expect(res.stdout.trim()).toBe("--debug-cli-check");
    expect(res.status).toBe(0);
  });

  test("run with no command fails with a message", () => {
    const res = crashcue("run");
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("Please provide a command to run");
  });
});
