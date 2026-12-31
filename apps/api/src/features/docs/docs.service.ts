import { z } from 'zod';
import TEXTS from '../../i18n/index.js';
import { ErrorIdEnum } from '../../types/ErrorIdEnum.js';
import { responseSchemas, type ResponseName } from './docs.model.js';
import { operations, type Operation } from './docs.operations.js';

const { docs: texts } = TEXTS;

const SECURITY_SCHEME = 'adminToken';
const toRef = (name: string) => `#/components/schemas/${name}`;

function toInputSchema(schema: z.ZodType) {
  const { $schema: _schema, ...json } = z.toJSONSchema(schema, { io: 'input' });
  return json;
}

function getComponentSchemas() {
  const registry = z.registry<{ id: string }>();
  Object.entries(responseSchemas).forEach(([id, schema]) => registry.add(schema, { id }));
  const { schemas } = z.toJSONSchema(registry, { uri: toRef });

  return Object.fromEntries(
    Object.entries(schemas).map(([name, { $schema: _schema, $id: _id, ...json }]) => [name, json]),
  );
}

function getParameters({ path, query, header }: Operation) {
  const pathParameters = [...path.matchAll(/\{(\w+)\}/g)].map(([, name]) => ({
    name,
    in: 'path',
    required: true,
    description: texts.params[name as 'id' | 'slug' | 'token'],
    schema: { type: 'string' },
  }));
  const headerParameters = header
    ? [
        {
          name: header.name,
          in: 'header',
          required: true,
          description: header.description,
          example: header.example,
          schema: header.schema ? toInputSchema(header.schema) : { type: 'string' },
        },
      ]
    : [];
  const { properties = {}, required = [] }: z.core.JSONSchema.BaseSchema = query
    ? toInputSchema(query)
    : {};
  const queryParameters = Object.entries(properties).map(([name, schema]) => ({
    name,
    in: 'query',
    required: required.includes(name),
    schema,
  }));

  return [...pathParameters, ...headerParameters, ...queryParameters];
}

function getErrors({ isPrivate, query, header, body, errors }: Operation) {
  const all: Record<string, ErrorIdEnum[]> = {
    400: [
      ...(query || header?.schema || body ? [ErrorIdEnum.validationError] : []),
      ...(body ? [ErrorIdEnum.invalidJson] : []),
      ...(errors?.[400] ?? []),
    ],
    401: [
      ...(isPrivate ? [ErrorIdEnum.unauthorized, ErrorIdEnum.invalidToken] : []),
      ...(errors?.[401] ?? []),
    ],
    404: errors?.[404] ?? [],
    409: errors?.[409] ?? [],
    413: body ? [ErrorIdEnum.payloadTooLarge] : [],
    422: errors?.[422] ?? [],
    500: [ErrorIdEnum.internalError],
    502: errors?.[502] ?? [],
  };

  return Object.fromEntries(
    Object.entries(all)
      .filter(([, ids]) => ids.length > 0)
      .map(([status, ids]) => [
        status,
        {
          description: texts.errorIds(ids),
          content: { 'application/json': { schema: { $ref: toRef('Error') } } },
        },
      ]),
  );
}

function getContent(response?: ResponseName | 'image') {
  if (!response) {
    return {};
  }
  return {
    content:
      response === 'image'
        ? { 'image/*': { schema: { type: 'string', format: 'binary' } } }
        : { 'application/json': { schema: { $ref: toRef(response) } } },
  };
}

function toOpenApiOperation(operation: Operation) {
  const { tag, text, isPrivate, body, success, response } = operation;
  return {
    tags: [tag],
    ...text,
    ...(isPrivate && { security: [{ [SECURITY_SCHEME]: [] }] }),
    parameters: getParameters(operation),
    ...(body && {
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: toInputSchema(body.schema), example: body.example },
        },
      },
    }),
    responses: {
      [success]: { description: texts.success[success], ...getContent(response) },
      ...getErrors(operation),
    },
  };
}

export function createOpenApiDocument() {
  const paths: Record<string, Record<string, ReturnType<typeof toOpenApiOperation>>> = {};
  for (const operation of operations) {
    paths[operation.path] = {
      ...paths[operation.path],
      [operation.method]: toOpenApiOperation(operation),
    };
  }

  return {
    openapi: '3.1.0',
    info: { title: texts.title, version: '1.0.0', description: texts.description },
    servers: [{ url: '/' }],
    tags: Object.values(texts.tags).map((name) => ({ name })),
    paths,
    components: {
      securitySchemes: {
        [SECURITY_SCHEME]: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: texts.security,
        },
      },
      schemas: getComponentSchemas(),
    },
  };
}
