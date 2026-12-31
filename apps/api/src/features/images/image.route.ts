import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import type { ImageService } from './image.service.js';

export function createImageRouter(imageService: ImageService): Router {
  const router = Router();

  router.get(
    '/:id',
    asyncHandler(async (req, res) => {
      const image = await imageService.getImage(req.params.id as string);
      res
        .set({
          'Content-Type': image.contentType,
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
        })
        .send(Buffer.from(image.data));
    }),
  );

  return router;
}
