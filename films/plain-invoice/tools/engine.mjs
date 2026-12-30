// The project's real engine, loaded without any installed packages.
import { register } from 'node:module';
register('./ts-hooks.mjs', import.meta.url);
export const load = (name) => import(new URL(`../../src/${name}.ts`, import.meta.url));
