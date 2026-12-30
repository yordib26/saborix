import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

const apiOrigin = new URL(process.env['SABORIX_API_URL'] || 'http://127.0.0.1:3000').origin;
app.use('/api', express.json(), async (req, res) => {
  const headers = new Headers();
  for (const nombre of ['authorization', 'idempotency-key']) {
    const valor = req.get(nombre);
    if (valor) headers.set(nombre, valor);
  }
  const cuerpo = ['GET', 'HEAD'].includes(req.method) || req.body === undefined
    ? undefined : JSON.stringify(req.body);
  if (cuerpo !== undefined) headers.set('content-type', 'application/json');

  res.set('Cache-Control', 'no-store');
  try {
    const respuesta = await fetch(`${apiOrigin}${req.originalUrl}`, {
      method: req.method, headers, body: cuerpo, redirect: 'error', signal: AbortSignal.timeout(10000)
    });
    res.status(respuesta.status).type('application/json').send(await respuesta.text());
  } catch {
    res.status(502).json({ success: false, message: 'No se pudo conectar con la API de SABORIX.' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
