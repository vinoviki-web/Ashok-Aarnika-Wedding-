import { promises as fs } from 'node:fs';
import path from 'node:path';

/**
 * Tiny JSON-file store for local use. It writes to site/.data/.
 * On a serverless host (Vercel etc.) files do not persist — swap these two
 * functions for a database such as Neon before going live.
 */
const dir = path.join(process.cwd(), '.data');
let queue: Promise<unknown> = Promise.resolve();

export async function readJson<T>(name: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(path.join(dir, name), 'utf8')) as T;
  } catch {
    return fallback;
  }
}

/** Runs read-modify-write steps one at a time so two requests cannot overwrite each other. */
export function updateJson<T>(name: string, fallback: T, change: (current: T) => T): Promise<T> {
  const run = queue.then(async () => {
    const next = change(await readJson(name, fallback));
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), JSON.stringify(next, null, 2));
    return next;
  });
  queue = run.catch(() => {});
  return run;
}
