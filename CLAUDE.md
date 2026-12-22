# screenshot-tripwire

Pre-commit gate for marketing images, PNG and JPEG only. Sibling of `trailer-tripwire` and `copy-tripwire`. ESM only, Node >= 18. The README has the commands, the heuristics table and the Steam slots.

Run `bash scripts/check.sh` before you call a change done. It runs `npm ci` first when the lockfile changed. CI runs the same script on Node 18, 20 and 22, on Ubuntu and Windows.

## Dependencies
pngjs and jpeg-js, nothing else. Keep the decoding in pure JavaScript (no sharp), so the tool installs anywhere without native code.

## Hook contract
All three tripwires write to one pre-commit file, so a change here can break the other two.
- `lib/hook-compose.mjs` is byte for byte the same file in all three repos (pure functions, no fs). Change it in trailer-tripwire and copy it here, so the copies stay identical. `lib/install-hooks.mjs` is this repo's own thin wrapper.
- Hook file: `git rev-parse --git-path hooks` + `/pre-commit`, which honours core.hooksPath and linked worktrees.
- Own block: `# screenshot-tripwire:v1` / `npx --no -- screenshot-tripwire check || exit $?` / `# screenshot-tripwire:v1 end`. Reinstall rewrites only that block.
- Siblings' blocks and hand-written lines are never changed, because they aren't ours. Old generated hooks migrate to one block per gate (screenshot, trailer, copy). An unrelated hook is refused untouched.

## What `check` reads
Staged blobs (index content, not the working tree) of .png/.jpg/.jpeg under `brand/goneidle-landing/`, and nothing else. The path is hardcoded in `lib/check.mjs`. Any internal error exits 1, because a run that broke must not look like a pass.

## Steam slots
A file name decides which dimensions apply. If a real asset isn't recognized, change the pattern in `lib/audit.mjs` and leave the dimension check as strict as it is, because Steam resizes a capsule with the wrong dimensions and ruins it.
