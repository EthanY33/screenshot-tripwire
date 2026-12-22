---
name: verify
description: Check a screenshot-tripwire change by running the real CLI and the real pre-commit hook on sample images. Use after changing bin/ or lib/, before committing.
---

`bash scripts/check.sh` runs the unit tests. This is the other half: use the tool the way a project that installed it does, and read what it prints. It needs Node 18 or newer, git and the npm registry. No accounts.

## Set up a project that uses it

From the repo root:

```bash
[ -d node_modules ] || npm ci
REPO=$PWD
rm -rf /tmp/st-verify && mkdir /tmp/st-verify && cd /tmp/st-verify || exit 1
git init -q . && git config user.email test@example.com && git config user.name test && git config commit.gpgsign false
npm init -y > /dev/null && npm install --silent "$REPO"
echo 'node_modules/' > .gitignore
mkdir -p brand/goneidle-landing
cat > image.cjs <<'EOF'
// node image.cjs <file> <width> <height> [transparent]
// Four noisy color stripes, so the image isn't tiny, flat or gray. "transparent" clears a 40 px border.
const { PNG } = require('./node_modules/screenshot-tripwire/node_modules/pngjs');
const jpeg = require('./node_modules/screenshot-tripwire/node_modules/jpeg-js');
const [file, w, h, transparent] = process.argv.slice(2);
const image = new PNG({ width: +w, height: +h });
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const color = [[200, 60, 40], [60, 160, 60], [50, 90, 210], [220, 190, 60]][Math.floor((x / w) * 4)];
  const border = Math.min(x, y, w - 1 - x, h - 1 - y) < 40;
  image.data.set([...color.map((c) => c + Math.random() * 30), transparent && border ? 0 : 255], (y * w + x) * 4);
}
require('fs').writeFileSync(file, file.endsWith('.png') ? PNG.sync.write(image) : jpeg.encode(image, 90).data);
EOF
node image.cjs brand/goneidle-landing/capsule_main.png 616 353
node image.cjs brand/goneidle-landing/screenshot_1.jpg 1920 1080
node image.cjs brand/goneidle-landing/library_logo.png 1280 720 transparent
node image.cjs brand/goneidle-landing/bad_capsule_main.png 600 353 transparent
```

`npm install` links to the repo, so later edits there show up here without installing again. Every block below starts with its own `cd`, because a new Bash call starts in the repo again.

## Go through the part you changed

**Audit** (`lib/audit.mjs`)

```bash
cd /tmp/st-verify/brand/goneidle-landing || exit 1
npx --no -- screenshot-tripwire audit capsule_main.png screenshot_1.jpg library_logo.png; echo "exit $?"
npx --no -- screenshot-tripwire audit bad_capsule_main.png; echo "exit $?"
```

The first three files print `ok` and exit 0. A transparent border is fine on a library logo and nowhere else, so the last file exits 2 with `STEAM_DIMS` and `TRANSPARENT_CORNER`. If you added or changed a heuristic, make one image that should trip it and one close to it that should not, and run both.

**Hook** (`lib/check.mjs`, `lib/install-hooks.mjs`, `lib/hook-compose.mjs`)

```bash
cd /tmp/st-verify || exit 1
npx --no -- screenshot-tripwire install-hooks; cat .git/hooks/pre-commit
git add .gitignore package.json brand/goneidle-landing/capsule_main.png && git commit -qm good; echo "exit $?"
git add brand/goneidle-landing/bad_capsule_main.png && git commit -qm bad; echo "exit $?"
git log --oneline
```

The first commit goes through. The second is blocked with exit 1, and the log still shows only `good`.

## Try something that should fail

```bash
cd /tmp/st-verify || exit 1
npx --no -- screenshot-tripwire audit --jsno brand/goneidle-landing/capsule_main.png; echo "exit $?"
head -c 20000 brand/goneidle-landing/capsule_main.png > cut_off.png
npx --no -- screenshot-tripwire audit cut_off.png; echo "exit $?"
printf '#!/bin/sh\necho mine\n' > .git/hooks/pre-commit
npx --no -- screenshot-tripwire install-hooks; echo "exit $?"; cat .git/hooks/pre-commit
```

The mistyped option exits 64 and audits nothing. The cut-off file exits 2 with `DECODE_FAIL`. The unrelated hook is refused with exit 1 and is still the same two lines.

Show the commands you ran with their output and exit codes, then `rm -rf /tmp/st-verify`.
