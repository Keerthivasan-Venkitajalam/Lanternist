import { load } from './engine.mjs';
for (const m of ['validate','calc','ubl','cii','croatia','studio','parse-cii','parse','ksef']) {
  try { const x = await load(m); console.log(m, 'ok', Object.keys(x).join(',')); } catch (e) { console.log(m, 'FAIL', e.message.slice(0,150)); }
}
