import { build } from 'esbuild';

const shared = { bundle: true, platform: 'node', target: 'node22', format: 'cjs', external: ['electron'] };
await build({ ...shared, entryPoints: ['src/main/index.ts'], outfile: 'dist/main/index.js' });
await build({ ...shared, entryPoints: ['src/preload/index.ts'], outfile: 'dist/preload/index.js' });
