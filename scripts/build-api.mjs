import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const entryFile = path.resolve(projectRoot, 'src/server/vercelEntry.ts');
const outFile = path.resolve(projectRoot, 'api/index.js');

async function buildVercelApi() {
  let esbuild;
  try {
    esbuild = await import('esbuild');
  } catch {
    if (fs.existsSync(outFile)) {
      console.log(
        '[build-api] esbuild not installed in this environment; using prebuilt api/index.js'
      );
      return;
    }
    throw new Error(
      'esbuild is required to build api/index.js when prebuilt bundle is absent'
    );
  }

  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  await esbuild.build({
    entryPoints: [entryFile],
    outfile: outFile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    packages: 'external',
    sourcemap: false,
    banner: {
      js: '// Auto-generated from src/server/vercelEntry.ts via scripts/build-api.mjs',
    },
  });
}

buildVercelApi().catch((err) => {
  console.error('[build-api] Failed to bundle Vercel API:', err);
  process.exit(1);
});
