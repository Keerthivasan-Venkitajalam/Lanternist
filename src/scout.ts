// A first walk through a project: what is there, and where the truth is likely to be.
import { spawnSync } from 'node:child_process';
import { closeSync, type Dirent, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from 'node:fs';
import { basename, extname, join, relative } from 'node:path';
import { folderOf } from './film.ts';

const SKIP = new Set([
    'node_modules',
    '.git',
    'dist',
    'build',
    'out',
    'target',
    'vendor',
    'coverage',
    '__pycache__',
    '.venv',
    'venv',
    '.next',
    'lanternist-film',
    '.idea',
    '.vscode',
    'site-packages',
  ]),
  CODE = new Set(
    '.ts .tsx .js .jsx .mjs .cjs .py .rs .go .java .kt .swift .c .h .cc .cpp .hpp .cs .rb .php .ex .exs .scala .sol .zig .lua .dart .vue .svelte .sh .sql .ml .hs'.split(
      ' ',
    ),
  ),
  PICTURE = new Set(['.png', '.jpg', '.jpeg', '.svg', '.webp', '.gif']),
  DATA = new Set(['.json', '.csv', '.tsv', '.jsonl', '.log', '.txt', '.yaml', '.yml', '.toml', '.out', '.snap']),
  SECRET =
    /(^|[\\/])(\.env.*|\.?npmrc|\.netrc|\.pypirc|.*\.(pem|key|p12|pfx|jks|keystore|kdbx)|id_[a-z0-9]+|.*(secret|credential|backup.?code|passw(or)?d|service.?account|private.?key).*|(.*[._-])?(auth|access|refresh|api)?[._-]?tokens?\.(txt|json|ya?ml)|settings\.local\.json|kubeconfig.*|.*\.tfvars|.*\.tfstate.*)$/i,
  // A value behind such a name, in a small file with settings.
  INSIDE =
    /(passw(or)?d|secret|api[_-]?key|access[_-]?key|auth[_-]?token|private[_-]?key)["']?\s*[:=]\s*["']?(?!\$\{|<|your|xxx|change|example|null|true|false|none)[^\s"',}]{6,}/i;
const guarded = (f: string) => {
  try {
    return statSync(f).size < 1e5 && INSIDE.test(readFileSync(f, 'utf8'));
  } catch {
    return true;
  }
};
/** How large a PNG or a JPEG is, from its first bytes. */
export function dimensions(file: string): [number, number] | null {
  const b = Buffer.alloc(262144),
    fd = openSync(file, 'r');
  let n = 0;
  try {
    n = readSync(fd, b, 0, b.length, 0);
  } finally {
    closeSync(fd);
  }
  if (n > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (n > 4 && b.readUInt16BE(0) === 0xffd8)
    for (let i = 2; i + 9 < n && b[i] === 0xff; ) {
      const m = b[i + 1]!;
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
  return null;
}
const DECOR = /icon|logo|favicon|badge|avatar|banner|cover|social|og[-_]|promo|(^|\/)(tests?|fixtures?|spec)\//i;
/** Pictures that probably show the project itself at work: large enough to read, and not a logo. */
export const views = (project: string, files: string[]) =>
  files.flatMap((f) => {
    if (!/\.(png|jpe?g)$/i.test(f) || DECOR.test(f)) return [];
    const d = dimensions(join(project, f));
    return d && Math.min(...d) >= 360 && Math.max(...d) >= 700 ? [{ file: f, size: d }] : [];
  });
export interface Scout {
  name: string;
  code: { file: string; lines: number }[];
  tests: string[];
  pictures: string[];
  /** Pictures of the project at work. */
  views: { file: string; size: [number, number] }[];
  /** The mark of the project, for the last picture. */
  marks: string[];
  data: string[];
  docs: string[];
  about: string;
  commands: string[];
  files: number;
  /** There were too many to look at all of them. */
  cut?: boolean;
}
export function scout(project: string): Scout {
  const all: { file: string; size: number }[] = [],
    // Level by level, so that a large project is seen from the top and not from the letter A.
    folders: [string, number][] = [[project, 0]];
  let cut = false;
  // A folder film/ that belongs to the project is a part of it. Ours is not.
  const own = folderOf(project);
  for (let at = 0; at < folders.length; at++) {
    const [d, deep] = folders[at]!;
    if (all.length > 20000) {
      cut = true;
      break;
    }
    let here: Dirent[] = [];
    try {
      here = readdirSync(d, { withFileTypes: true });
    } catch {}
    for (const e of here) {
      const p = join(d, e.name);
      if (e.isDirectory()) {
        if (deep < 7 && !SKIP.has(e.name) && (deep || e.name !== own) && !(e.name.startsWith('.') && e.name !== '.github')) folders.push([p, deep + 1]);
      } else if (e.isFile() && !SECRET.test(e.name))
        try {
          all.push({ file: relative(project, p).replaceAll('\\', '/'), size: statSync(p).size });
        } catch {}
    }
  }
  const test = /(^|\/)(tests?|spec|__tests__|e2e)\/|[._-](test|spec)\.|(^|\/)test_/i,
    of = (s: Set<string>) => all.filter((x) => s.has(extname(x.file).toLowerCase())),
    lines = (f: string) => readFileSync(join(project, f), 'utf8').split('\n').length;
  const code = of(CODE)
    .filter((x) => !test.test(x.file) && x.size < 6e5)
    .sort((a, b) => b.size - a.size)
    .slice(0, 24)
    .map((x) => ({ file: x.file, lines: lines(x.file) }));
  const read = (f: string) => (existsSync(join(project, f)) ? readFileSync(join(project, f), 'utf8').replace(/^\ufeff/, '') : ''),
    commands: string[] = [];
  let about = '',
    name = basename(project);
  try {
    const p = JSON.parse(read('package.json') || '{}') as { name?: string; description?: string; scripts?: Record<string, string> };
    if (p.name) name = p.name.replace(/^@[^/]+\//, '');
    about = p.description ?? '';
    for (const k of Object.keys(p.scripts ?? {}).slice(0, 14)) commands.push(`npm run ${k}`);
  } catch {}
  for (const f of ['Cargo.toml', 'pyproject.toml']) {
    const t = read(f),
      n = /^name\s*=\s*"([^"]+)"/m.exec(t)?.[1],
      d = /^description\s*=\s*"([^"]+)"/m.exec(t)?.[1];
    if (n) name = n;
    if (d) about ||= d;
    if (t) commands.push(f === 'Cargo.toml' ? 'cargo test' : 'pytest');
  }
  if (read('go.mod')) commands.push('go test ./...');
  const pictures = of(PICTURE).map((x) => x.file);
  return {
    name,
    code,
    tests: all
      .filter((x) => test.test(x.file))
      .map((x) => x.file)
      .slice(0, 20),
    pictures: pictures.slice(0, 20),
    marks: pictures.filter((x) => /(^|\/)(icon|logo|mark)[^/]*\.(svg|png)$/i.test(x) && !test.test(x)).slice(0, 4),
    views: views(project, pictures.slice(0, 200)).slice(0, 16),
    data: of(DATA)
      .filter((x) => x.size > 200 && x.size < 4e6 && !/lock|tsconfig|package\.json/.test(x.file))
      .slice(0, 80)
      .filter((x) => !guarded(join(project, x.file)))
      .map((x) => x.file)
      .slice(0, 24),
    docs: all
      .filter((x) => /\.(md|rst|adoc)$/i.test(x.file))
      .map((x) => x.file)
      .slice(0, 16),
    about,
    commands,
    files: all.length,
    ...(cut ? { cut } : {}),
  };
}
export const tell = (s: Scout) =>
  [
    `${s.name}${s.about ? `: ${s.about.length > 300 ? `${s.about.slice(0, 300)} …` : s.about}` : ''} (${s.files} files${s.cut ? ', and more: only the upper folders were looked through' : ''})`,
    `Largest code, the rule that decides is probably in one of these: ${
      s.code
        .slice(0, 14)
        .map((c) => `${c.file} (${c.lines})`)
        .join(', ') || 'none found'
    }`,
    s.tests.length && `Tests, good for real cases: ${s.tests.slice(0, 10).join(', ')}`,
    s.data.length && `Data and output: ${s.data.slice(0, 12).join(', ')}`,
    s.views.length && `The project at work, OPEN AND LOOK AT THESE: ${s.views.map((v) => `${v.file} (${v.size.join('x')})`).join(', ')}`,
    s.marks.length && `Its logo, for the last picture (copy it to film/assets): ${s.marks.join(', ')}`,
    s.pictures.length && `Pictures: ${s.pictures.slice(0, 10).join(', ')}`,
    s.docs.length && `Texts: ${s.docs.slice(0, 8).join(', ')}`,
    s.commands.length && `It can be run: ${s.commands.join(', ')}`,
  ]
    .filter(Boolean)
    .join('\n');
/** The last real words of the project's history, only to see what it is proud of. */
export const history = (project: string) => {
  const r = spawnSync('git', ['log', '--format=%s', '-12'], { cwd: project, encoding: 'utf8', windowsHide: true });
  return r.status === 0 ? r.stdout.trim().split('\n').join(' | ') : '';
};
