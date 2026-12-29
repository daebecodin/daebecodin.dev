import type { AstroIntegration } from 'astro';
import type { IncomingMessage } from 'node:http';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { writeupSchema } from '../lib/writeup-schema.ts';

const API = '/__editor';
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

class Refused extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

/** Returns what is wrong with a file's frontmatter, or null. */
function problem(source: string): string | null {
  const block = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/.exec(source);
  if (!block) return 'The file must start with a frontmatter block between two --- lines.';
  let data: unknown;
  try { data = parse(block[1]); } catch (e) { return `Frontmatter: ${(e as Error).message.split('\n')[0]}`; }
  const result = writeupSchema.safeParse(data ?? {});
  if (result.success) return null;
  return result.error.issues.map((i) => `${i.path.join('.') || 'frontmatter'}: ${i.message}`).join('; ');
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new Refused(415, 'Send JSON.');
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    if ((size += chunk.length) > 5_000_000) throw new Refused(413, 'That file is over 5 MB.');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new Refused(400, 'Bad JSON.'); }
}

/** Only this computer, and only the site's own pages: other websites can also send requests to localhost. */
function assertLocal(req: IncomingMessage) {
  const host = req.headers.host ?? '';
  const remote = req.socket.remoteAddress ?? '';
  const origin = req.headers.origin;
  const site = req.headers['sec-fetch-site'];
  const loopback = remote === '::1' || remote.replace('::ffff:', '').startsWith('127.');
  if (!loopback || !LOCAL_HOSTS.includes(host.replace(/:\d+$/, ''))) throw new Refused(403, 'The editor only works on this computer.');
  if ((origin && new URL(origin).host !== host) || (site && site !== 'same-origin' && site !== 'none')) throw new Refused(403, 'Wrong origin.');
}

/** Adds /edit/ and its file API to `pnpm dev`. `pnpm build` never sees either. */
export function editor(): AstroIntegration {
  let dir = '';
  const list = async () =>
    (await readdir(dir, { recursive: true })).map((f) => f.split(path.sep).join('/')).filter((f) => /\.mdx?$/.test(f)).sort();
  const known = async (file: unknown) => {
    if (typeof file !== 'string' || !(await list()).includes(file)) throw new Refused(404, 'No such write-up.');
    return path.join(dir, file);
  };

  return {
    name: 'local-editor',
    hooks: {
      'astro:config:setup': ({ command, config, injectRoute }) => {
        if (command !== 'dev') return;
        dir = fileURLToPath(new URL('./content/writeups/', config.srcDir));
        injectRoute({ pattern: '/edit', entrypoint: new URL('./Editor.astro', import.meta.url) });
      },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use(API, async (req, res) => {
          const send = (status: number, body: unknown) => {
            res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
            res.end(JSON.stringify(body));
          };
          try {
            assertLocal(req);
            const file = new URL(req.url ?? '/', 'http://localhost').searchParams.get('file');

            if (req.method === 'GET' && !file) return send(200, await list());

            if (req.method === 'GET') {
              const full = await known(file);
              return send(200, { source: await readFile(full, 'utf8'), mtime: (await stat(full)).mtimeMs });
            }

            if (req.method === 'PUT') {
              const body = await readJson(req);
              const full = await known(body.file);
              if (typeof body.source !== 'string') throw new Refused(400, 'Nothing to save.');
              if (!body.force && (await stat(full)).mtimeMs !== body.mtime) throw new Refused(409, 'This file changed outside the editor.');
              const wrong = problem(body.source);
              if (wrong) throw new Refused(422, wrong);
              await writeFile(full, body.source);
              return send(200, { mtime: (await stat(full)).mtimeMs });
            }

            if (req.method === 'POST') {
              const { title, ext, date } = await readJson(req);
              if (typeof title !== 'string' || !title.trim()) throw new Refused(400, 'Give it a title.');
              if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Refused(400, 'Bad date.');
              const slug = title.normalize('NFKD').toLowerCase().replace(/['’\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
              if (!slug) throw new Refused(400, 'The title needs a letter or number for its address.');
              if ((await list()).some((f) => f.replace(/\.mdx?$/, '') === slug)) throw new Refused(409, `${slug} already exists.`);
              const name = `${slug}.${ext === 'mdx' ? 'mdx' : 'md'}`;
              const source = `---\ntitle: ${JSON.stringify(title.trim())}\ndescription: ""\ndate: ${date}\ntopics: []\ndraft: true\n---\n\n`;
              await mkdir(dir, { recursive: true });
              await writeFile(path.join(dir, name), source, { flag: 'wx' });
              return send(201, { file: name });
            }
            throw new Refused(405, 'Not supported.');
          } catch (e) {
            send(e instanceof Refused ? e.status : 500, { error: (e as Error).message });
          }
        });
      },
    },
  };
}
