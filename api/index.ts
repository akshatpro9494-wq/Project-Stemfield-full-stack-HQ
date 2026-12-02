import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Express } from 'express';
import { createAppServer } from '../server.js';

let cachedAppPromise: Promise<Express> | null = null;

function getApp(): Promise<Express> {
  if (!cachedAppPromise) {
    cachedAppPromise = createAppServer({
      envOverrides: {
        NODE_ENV: 'production',
      },
    }).then(({ app }) => app);
  }
  return cachedAppPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const app = await getApp();
  app(req as Parameters<Express>[0], res as Parameters<Express>[1]);
}
