import type { Request, Response } from 'express';
import { createBackendApp } from '../backend/src/app.js';

const app = createBackendApp();

export default function handler(req: Request, res: Response) {
  // Garante que rotas reescritas pela Vercel mantenham o prefixo /api
  if (req.url && !req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
  }
  return app(req, res);
}
