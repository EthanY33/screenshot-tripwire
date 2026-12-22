# Review instructions

Failure in this repo means a bad image passes as clean, or the installer damages a pre-commit hook somebody already had. That's always Important.

- A claim about behavior needs a file and a line as evidence.
- If a bug is part of a pattern, say so, so every case gets fixed.
- When `lib/hook-compose.mjs` changes, check that trailer-tripwire and copy-tripwire get the same change. The three copies have to stay identical.
- When `lib/check.mjs` or `bin/cli.mjs` changes, check that it still audits the staged blob and not the working tree, that a file name with an accent in it isn't skipped, and that a crash or a killed child never exits 0.
- When decoding in `lib/audit.mjs` changes, check that a small PNG that declares a huge size is still refused before it's decoded, also when it's 16-bit, interlaced or zero pixels wide. Those files used to take gigabytes of memory.
- When the Steam slots or the transparency rules change, check that `library_logo*` may still be transparent and that every other slot is still blocked for it.
- A change that makes a test, `scripts/check.sh`, the Stop hook or a workflow less strict is Important, even when CI is green.
- Skip lockfiles, generated files and anything CI already checks.
- Style and naming are a Nit. Report five of those at most.
