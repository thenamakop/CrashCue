import { readCliVersion } from "../src/diagnostics";
import pkg from "../package.json";

describe("readCliVersion", () => {
  test("returns the version from the CLI package.json", () => {
    expect(readCliVersion()).toBe(pkg.version);
  });
});
