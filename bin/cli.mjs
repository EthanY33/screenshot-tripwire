#!/usr/bin/env node
// screenshot-tripwire CLI dispatcher.
//   screenshot-tripwire audit [--json] <file>...
//   screenshot-tripwire check                       # audit currently-staged images under brand/goneidle-landing/
//   screenshot-tripwire install-hooks               # install pre-commit gate
//   screenshot-tripwire help

function help(exit = 0) {
  console.log(`screenshot-tripwire — pattern-checker for marketing image assets

Usage:
  screenshot-tripwire audit [--json] <file>...   Audit one or more images
  screenshot-tripwire check                      Audit staged images under brand/goneidle-landing/
  screenshot-tripwire install-hooks              Install pre-commit gate (shares the hook with the other tripwires)
  screenshot-tripwire help                       Show this message

Short alias: \`st\` works the same as \`screenshot-tripwire\`.

Findings levels: CRITICAL (block, exit 2), WARN (advisory), NOTE (informational).
Catches: wrong Steam capsule dims, transparent corners, monochrome flat palette,
blank frames, over-compression. See README for the full heuristic table.
`);
  process.exit(exit);
}

const [, , cmd, ...rest] = process.argv;

if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") help(0);

try {
  if (cmd === "audit") {
    const { runAuditCli } = await import("../lib/audit.mjs");
    await runAuditCli(rest);
  } else if (cmd === "check") {
    await import("../lib/check.mjs");
  } else if (cmd === "install-hooks") {
    const { installHooks } = await import("../lib/install-hooks.mjs");
    process.exitCode = installHooks().ok ? 0 : 1;
  } else {
    console.error(`screenshot-tripwire: unknown command "${cmd}"\n`);
    help(64);
  }
} catch (e) {
  console.error(e);
  process.exitCode = 1;
}
