import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

function getBodyError(error: unknown): AppError | null {
  const type = error instanceof Error && 'type' in error ? error.type : null;

  if (type === 'entity.too.large') {
    return new AppError(413, 'payload_too_large', 'Os dados enviados são grandes demais. Use menos imagens.');
  }
  if (type === 'entity.parse.failed') {
    return new AppError(400, 'invalid_json', 'JSON inválido');
  }
  return null;
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof AppError) {
    res.status(error.statusCode).json(error.toTError());
    return;
  }

  if (error instanceof ZodError) {
    const details: Record<string, unknown> = {};

    for (const issue of error.issues) {
      const path = issue.path.join('.') || 'root';
      details[path] = issue.message;
    }

    res.status(400).json({
      code: '400',
      message: 'Dados inválidos',
      details,
      timestamp: new Date().toISOString(),
      id: 'validation_error',
    });
    return;
  }

  const bodyError = getBodyError(error);

  if (bodyError) {
    res.status(bodyError.statusCode).json(bodyError.toTError());
    return;
  }

  console.error(error);

  res.status(500).json({
    code: '500',
    message: 'Erro interno do servidor',
    timestamp: new Date().toISOString(),
    id: 'internal_error',
  });
}
