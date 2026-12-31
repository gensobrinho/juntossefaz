import { beforeAll, describe, expect, it } from '@jest/globals';
import type { Router } from 'express';
import { operations } from '../../docs.operations.js';
import { createOpenApiDocument } from '../../docs.service.js';

type Layer = {
  route?: { path: string; methods: Record<string, boolean> };
  handle: Partial<Router>;
  match: (path: string) => boolean;
  path: string;
};

const UNDOCUMENTED = [
  ['get', '/openapi.json'],
  ['get', '/demo'],
  ['get', '/demo/any'],
  ['post', '/demo'],
  ['put', '/demo/any'],
  ['delete', '/demo/any'],
];

const getStack = (router: Partial<Router>) => (router.stack ?? []) as unknown as Layer[];

const countRoutes = (router: Partial<Router>): number =>
  getStack(router).reduce((total, layer) => total + (layer.route ? 1 : countRoutes(layer.handle)), 0);

function findRoute(router: Partial<Router>, method: string, path: string): Layer['route'] {
  for (const layer of getStack(router)) {
    if (!layer.match(path)) {
      continue;
    }
    if (layer.route?.methods[method]) {
      return layer.route;
    }
    const nested = findRoute(layer.handle, method, path.slice(layer.path.length) || '/');
    if (nested) {
      return nested;
    }
  }
  return undefined;
}

describe('OpenAPI document', () => {
  let router: Router;

  beforeAll(async () => {
    process.env.DATABASE_URL ??= 'postgresql://user:password@127.0.0.1:5432/test';
    process.env.JWT_SECRET ??= 'test-secret';
    const { createApp } = await import('../../../../index.js');
    router = createApp().app.router as unknown as Router;
  });

  it('should document every route of the API and nothing else', () => {
    const documented = operations.map(({ method, path }) => [
      method,
      path.replace(/\{\w+\}/g, 'any'),
    ]);
    const routes = [...documented, ...UNDOCUMENTED].map(([method, path]) =>
      findRoute(router, method, path),
    );

    expect(routes).not.toContain(undefined);
    expect(new Set(routes).size).toBe(countRoutes(router));
    expect(routes).toHaveLength(countRoutes(router));
  });

  it('should use body examples accepted by the API', () => {
    operations.forEach(({ body }) => {
      expect(body?.schema.safeParse(body.example).error).toBeUndefined();
    });
  });

  it('should only point to schemas that exist', () => {
    const document = createOpenApiDocument();
    const names = [...JSON.stringify(document).matchAll(/#\/components\/schemas\/(\w+)/g)];

    expect(names.length).toBeGreaterThan(0);
    names.forEach(([, name]) => expect(document.components.schemas).toHaveProperty(name));
  });

  it('should require the token only on private routes', () => {
    const { paths } = createOpenApiDocument();

    expect(paths['/admin/orders'].get.security).toEqual([{ adminToken: [] }]);
    expect(paths['/products'].get.security).toBeUndefined();
  });
});
