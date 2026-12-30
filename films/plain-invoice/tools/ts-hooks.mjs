// Lets plain node run the project's TypeScript sources (extensionless imports, JSON imports).
export async function resolve(spec, ctx, next) {
  if (spec.startsWith('.') && !/\.(ts|mjs|js|json)$/.test(spec)) return next(`${spec}.ts`, ctx);
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (url.endsWith('.json')) return next(url, { ...ctx, importAttributes: { type: 'json' } });
  return next(url, ctx);
}
