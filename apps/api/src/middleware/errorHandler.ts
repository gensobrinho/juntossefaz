import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';
import TEXTS from '../i18n/index.js';
import { ErrorIdEnum } from '../types/ErrorIdEnum.js';

function getBodyError(error: unknown): AppError | null {
  const type = error instanceof Error && 'type' in error ? error.type : null;

  if (type === 'entity.too.large') {
    return new AppError(413, ErrorIdEnum.payloadTooLarge, TEXTS.http.payloadTooLarge);
  }
  if (type === 'entity.parse.failed') {
    return new AppError(400, ErrorIdEnum.invalidJson, TEXTS.http.invalidJson);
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
      message: TEXTS.http.invalidData,
      details,
      timestamp: new Date().toISOString(),
      id: ErrorIdEnum.validationError,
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
    message: TEXTS.http.internalError,
    timestamp: new Date().toISOString(),
    id: ErrorIdEnum.internalError,
  });
}
