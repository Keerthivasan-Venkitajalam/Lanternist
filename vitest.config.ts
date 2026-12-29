import { defineConfig } from 'vitest/config';
import { readFileSync } from 'node:fs';
export default defineConfig({
  plugins: [{ name: 'md', enforce: 'pre', load: (id) => (id.endsWith('.md') ? `export default ${JSON.stringify(readFileSync(id, 'utf8'))}` : null) }],
  test: { bail: 1, testTimeout: 40000, hookTimeout: 20000 },
});
