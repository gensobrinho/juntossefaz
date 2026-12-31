import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import TEXTS from '../../i18n/index.js';
import { createOpenApiDocument } from './docs.service.js';

export function createDocsRouter(): Router {
  const router = Router();
  const document = createOpenApiDocument();

  router.get('/openapi.json', (_req, res) => {
    res.json(document);
  });
  router.use(
    '/docs',
    swaggerUi.serve,
    swaggerUi.setup(document, { customSiteTitle: TEXTS.docs.title }),
  );

  return router;
}
