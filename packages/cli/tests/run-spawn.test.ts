import { CLI } from "../src/cli";
import { Notifier } from "../../notifier/src/index";
import Conf from "conf";
import fs from "fs";
import os from "os";
import path from "path";

// Real child processes through the real shell; only the sound and the config store are faked.
jest.mock("../../notifier/src/index");
jest.mock("conf");

jest.setTimeout(30000);

describe("crashcue run (real spawn)", () => {
  let cli: CLI;
  let notify: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    notify = jest.fn().mockResolvedValue(undefined);
    (Notifier as unknown as jest.Mock).mockImplementation(() => ({ notify }));
    (Conf as unknown as jest.Mock).mockImplementation(() => ({
      get: jest.fn(),
      set: jest.fn(),
    }));
    cli = new CLI();
  });

  const runWin = process.platform === "win32" ? test : test.skip;

  runWin("cmd /c exit 3 returns 3 and plays the sound", async () => {
    expect(await cli.run(["cmd", "/c", "exit", "3"])).toBe(3);
    expect(notify).toHaveBeenCalledTimes(1);
  });

  test("node -e process.exit(3) returns 3 and plays the sound", async () => {
    expect(await cli.run(["node", "-e", "process.exit(3)"])).toBe(3);
    expect(notify).toHaveBeenCalledTimes(1);
  });

  test("exit 0 plays no sound", async () => {
    expect(await cli.run(["node", "-e", "process.exit(0)"])).toBe(0);
    expect(notify).not.toHaveBeenCalled();
  });

  test("npm --version works (a .cmd shim on Windows)", async () => {
    expect(await cli.run(["npm", "--version"])).toBe(0);
  });

  test("arguments with spaces, quotes and backslashes survive", async () => {
    const out = path.join(
      fs.mkdtempSync(path.join(os.tmpdir(), "crashcue-")),
      "argv.json",
    );
    const script =
      "require('fs').writeFileSync(process.argv[1], JSON.stringify(process.argv.slice(2)))";
    const args = [
      "hello world",
      'say "hi" & bye',
      "C:\\my dir\\",
      "plain",
      "",
    ];

    expect(await cli.run(["node", "-e", script, out, ...args])).toBe(0);
    expect(JSON.parse(fs.readFileSync(out, "utf8"))).toEqual(args);
    fs.rmSync(path.dirname(out), { recursive: true, force: true });
  });
});
