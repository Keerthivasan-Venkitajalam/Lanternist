import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith('.')) return n(s + '.ts', c); throw e; } }
export async function load(u, c, n) { if (u.endsWith('.json')) return n(u, { ...c, importAttributes: { type: 'json' } }); return n(u, c); }
`));
