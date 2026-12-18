import { buildCommand, quoteArg } from "../src/utils/quote";

describe("quoteArg on win32", () => {
  const q = (a: string) => quoteArg(a, "win32");

  test("leaves plain arguments bare", () => {
    expect(q("3")).toBe("3");
    expect(q("/c")).toBe("/c");
    expect(q("--flag")).toBe("--flag");
    expect(q("C:\\dir\\file.txt")).toBe("C:\\dir\\file.txt");
  });

  test("quotes empty and spaced arguments", () => {
    expect(q("")).toBe('""');
    expect(q("hello world")).toBe('"hello world"');
  });

  test("doubles a trailing backslash inside quotes", () => {
    expect(q("C:\\my dir\\")).toBe('"C:\\my dir\\\\"');
  });

  test("quotes cmd metacharacters", () => {
    expect(q("a&b")).toBe('"a&b"');
  });

  test("escapes embedded quotes and hides metacharacters from cmd", () => {
    expect(q('say "hi"')).toBe('^"say \\^"hi\\^"^"');
    expect(q('"a" & b')).toBe('^"\\^"a\\^" ^& b^"');
  });
});

describe("quoteArg on posix", () => {
  const q = (a: string) => quoteArg(a, "linux");

  test("leaves plain arguments bare", () => {
    expect(q("--flag=value")).toBe("--flag=value");
    expect(q("/usr/bin/x")).toBe("/usr/bin/x");
  });

  test("single-quotes everything else", () => {
    expect(q("")).toBe("''");
    expect(q("hello world")).toBe("'hello world'");
    expect(q("don't")).toBe("'don'\\''t'");
    expect(q("a;b")).toBe("'a;b'");
    expect(q('say "hi"')).toBe("'say \"hi\"'");
  });
});

describe("buildCommand", () => {
  test("joins bare words into one string", () => {
    expect(buildCommand(["cmd", "/c", "exit", "3"], "win32")).toBe(
      "cmd /c exit 3",
    );
  });

  test("keeps the first word as typed and quotes later ones", () => {
    expect(
      buildCommand(['"C:\\Program Files\\app.exe"', "a b"], "win32"),
    ).toBe('"C:\\Program Files\\app.exe" "a b"');
    expect(buildCommand(["npm test"], "linux")).toBe("npm test");
  });
});
