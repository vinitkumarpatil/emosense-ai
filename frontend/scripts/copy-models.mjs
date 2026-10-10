// Copies the pretrained face-api model weights that ship inside the
// @vladmandic/face-api npm package into frontend/public/models so Vite can
// serve them as static assets. Keeping this as a build step means we never
// commit binary weights to the repo and never fetch them from a third-party
// CDN at runtime — inference stays fully on-device.
//
// Models copied (all MIT-licensed, bundled with @vladmandic/face-api):
//   - tiny_face_detector : lightweight face detector
//   - face_landmark_68   : 68-point landmarks (improves expression alignment)
//   - face_expression    : the genuine 7-class expression classifier (CNN)
import { existsSync, mkdirSync, readdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const WANTED_PREFIXES = [
  'tiny_face_detector_model',
  'face_landmark_68_model',
  'face_expression_model',
];

function resolvePackageModelDir() {
  // Resolve the installed package location, then walk up to its model dir.
  const pkgJson = require.resolve('@vladmandic/face-api/package.json');
  const pkgRoot = dirname(pkgJson);
  const candidates = [join(pkgRoot, 'model'), join(pkgRoot, 'dist', 'model')];
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  throw new Error(
    `Could not find bundled model directory. Looked in:\n  ${candidates.join('\n  ')}`
  );
}

function main() {
  const srcDir = resolvePackageModelDir();
  const destDir = join(__dirname, '..', 'public', 'models');
  mkdirSync(destDir, { recursive: true });

  const files = readdirSync(srcDir).filter((f) =>
    WANTED_PREFIXES.some((p) => f.startsWith(p))
  );

  if (files.length === 0) {
    throw new Error(`No matching model files found in ${srcDir}`);
  }

  let copied = 0;
  for (const file of files) {
    copyFileSync(join(srcDir, file), join(destDir, file));
    copied += 1;
  }
  console.log(`[copy-models] copied ${copied} model file(s) -> ${destDir}`);
}

try {
  main();
} catch (err) {
  console.error('[copy-models] FAILED:', err.message);
  console.error(
    '[copy-models] The app will still start, but emotion inference will be ' +
      'disabled until model files exist in public/models. Run `npm install` ' +
      'then `npm run copy-models`.'
  );
  // Do not hard-fail dev/build; the UI surfaces a clear "models missing" state.
  process.exit(0);
}
