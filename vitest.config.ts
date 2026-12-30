import { defineConfig } from 'vitest/config';
import { readFileSync } from 'node:fs';
const slow = !!process.env.CI;
export default defineConfig({
  plugins: [{ name: 'md', enforce: 'pre', load: (id) => (id.endsWith('.md') ? `export default ${JSON.stringify(readFileSync(id, 'utf8'))}` : null) }],
  // Films bring their own tests along in films/*/research. They belong to the projects they are about.
  // A runner without a graphics card draws every picture on its processor, and takes many times as long.
  test: {
    include: ['tests/**/*.test.ts'],
    testTimeout: slow ? 600000 : 60000,
    hookTimeout: slow ? 120000 : 20000,
    maxConcurrency: slow ? 1 : 3,
    fileParallelism: false,
  },
});
