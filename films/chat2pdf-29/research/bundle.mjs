// Node's own type stripping and a resolver hook: the source runs as it is; packages come from a finished copy.
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  try { return await next(spec, ctx); } catch (e) {
    if (spec.startsWith('.')) { for (const x of ['.ts', '/index.ts']) { try { return await next(spec + x, ctx); } catch {} } throw e; }
    return next(spec, { ...ctx, parentURL: 'file:///<home>/Downloads/Chat2pdf/package.json' });
  }
}`));
