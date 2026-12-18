// Builds the single command string that `crashcue run` hands to the shell.

const WIN_SAFE = /^[A-Za-z0-9_\-.:+@/\\]+$/;
const SH_SAFE = /^[A-Za-z0-9_@%+=:,./-]+$/;

function quoteWindows(arg: string): string {
  if (arg === "") return '""';
  if (WIN_SAFE.test(arg)) return arg;

  // CreateProcess rules: double the backslashes before a quote, escape the
  // quote, double a trailing run of backslashes, then wrap in quotes.
  const wrapped = `"${arg.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, "$1$1")}"`;

  // Quotes inside the argument flip cmd.exe's own quote state, which would
  // expose & | < > ^ ( ) to cmd. Hide every such character behind a caret.
  // shortcut: %VAR% still expands for defined variables, and a .cmd/.bat target
  // re-parses the line, so quotes plus metacharacters there are not guaranteed.
  return arg.includes('"') ? wrapped.replace(/[()%!^"<>&|]/g, "^$&") : wrapped;
}

function quotePosix(arg: string): string {
  if (arg === "") return "''";
  if (SH_SAFE.test(arg)) return arg;
  return `'${arg.replace(/'/g, "'\\''")}'`;
}

export function quoteArg(arg: string, platform: string): string {
  return platform === "win32" ? quoteWindows(arg) : quotePosix(arg);
}

// The first word stays as typed so `crashcue run "npm test"` and pre-quoted
// program paths keep working; every later word is quoted only when needed.
export function buildCommand(args: string[], platform: string): string {
  const [cmd, ...rest] = args;
  return [cmd, ...rest.map((a) => quoteArg(a, platform))].join(" ");
}
