import type { z } from 'zod';
import { webhookSchema, WEBHOOK_SIGNATURE_HEADER } from '../../adapters/JuntoSeFazPaymentAdapter.js';
import TEXTS from '../../i18n/index.js';
import { ErrorIdEnum } from '../../types/ErrorIdEnum.js';
import { loginSchema } from '../auth/auth.model.js';
import { getDashboardSchema } from '../dashboard/dashboard.model.js';
import {
  createOrderSchema,
  getOrdersSchema,
  idempotencyKeySchema,
  updateOrderStatusSchema,
} from '../orders/order.model.js';
import { simulateOutcomeSchema } from '../payments/payment.model.js';
import {
  createProductSchema,
  getProductsSchema,
  updateProductSchema,
} from '../products/product.model.js';
import {
  changePasswordSchema,
  createUserSchema,
  updateUserSchema,
} from '../users/user.model.js';
import type { ResponseName } from './docs.model.js';

const { tags, operations: texts, params } = TEXTS.docs;

export type Operation = {
  method: 'get' | 'post' | 'put' | 'patch' | 'delete';
  path: string;
  tag: string;
  text: { summary: string; description?: string };
  isPrivate?: boolean;
  query?: z.ZodObject;
  header?: { name: string; description: string; example: string; schema?: z.ZodType };
  body?: { schema: z.ZodType; example: object };
  success: 200 | 201 | 204;
  response?: ResponseName | 'image';
  errors?: Partial<Record<400 | 401 | 404 | 409 | 422 | 502, ErrorIdEnum[]>>;
};

const productExample = {
  name: 'Caneca esmaltada',
  category: 'Casa',
  summary: 'Caneca leve para café.',
  description: 'Caneca esmaltada de 350 ml, resistente a quedas.',
  priceInCents: 4990,
  images: [{ url: '/products/caneca.svg', alt: 'Caneca esmaltada azul' }],
  status: 'active',
  isFeatured: false,
};

const orderExample = {
  customer: {
    name: 'Ana Exemplo',
    email: 'ana@exemplo.com',
    phone: '11900000000',
    document: '52998224725',
  },
  address: {
    zipCode: '01001000',
    street: 'Praça da Sé',
    number: '100',
    complement: '',
    district: 'Sé',
    city: 'São Paulo',
    state: 'SP',
  },
  items: [{ productId: 'prod-1', quantity: 1 }],
  paymentMethod: 'pix',
};

const { orderNotFound, paymentClosed, gatewayUnavailable, userNotFound, productNotFound } =
  ErrorIdEnum;
const imageErrors = [ErrorIdEnum.invalidImage, ErrorIdEnum.imageTooLarge];

export const operations: Operation[] = [
  {
    method: 'get', path: '/health', tag: tags.system, text: texts.health,
    success: 200, response: 'Health',
  },
  {
    method: 'get', path: '/products', tag: tags.catalog, text: texts.getProducts,
    query: getProductsSchema, success: 200, response: 'ProductPage',
  },
  {
    method: 'get', path: '/products/{slug}', tag: tags.catalog, text: texts.getProduct,
    success: 200, response: 'Product', errors: { 404: [productNotFound] },
  },
  {
    method: 'get', path: '/categories', tag: tags.catalog, text: texts.getCategories,
    success: 200, response: 'CategoryList',
  },
  {
    method: 'get', path: '/images/{id}', tag: tags.catalog, text: texts.getImage,
    success: 200, response: 'image', errors: { 404: [ErrorIdEnum.imageNotFound] },
  },
  {
    method: 'get', path: '/shipping', tag: tags.checkout, text: texts.getShipping,
    success: 200, response: 'Shipping',
  },
  {
    method: 'post', path: '/orders', tag: tags.checkout, text: texts.createOrder,
    header: {
      name: 'Idempotency-Key',
      description: params.idempotencyKey,
      example: 'swagger-compra-0001',
      schema: idempotencyKeySchema,
    },
    body: { schema: createOrderSchema, example: orderExample },
    success: 201, response: 'CreatedOrder',
    errors: {
      409: [
        ErrorIdEnum.outOfStock,
        ErrorIdEnum.productUnavailable,
        ErrorIdEnum.idempotencyConflict,
      ],
    },
  },
  {
    method: 'get', path: '/orders/{token}', tag: tags.checkout, text: texts.getPaymentOrder,
    success: 200, response: 'PaymentOrder', errors: { 404: [orderNotFound] },
  },
  {
    method: 'post', path: '/orders/{token}/payments', tag: tags.checkout, text: texts.retryPayment,
    success: 201, response: 'PaymentOrder',
    errors: { 404: [orderNotFound], 409: [paymentClosed], 502: [gatewayUnavailable] },
  },
  {
    method: 'post', path: '/orders/{token}/cancel', tag: tags.checkout, text: texts.cancelPayment,
    success: 200, response: 'PaymentOrder',
    errors: { 404: [orderNotFound], 409: [paymentClosed], 502: [gatewayUnavailable] },
  },
  {
    method: 'post', path: '/orders/{token}/confirm', tag: tags.checkout, text: texts.confirmPayment,
    success: 200, response: 'PaymentOrder',
    errors: {
      404: [orderNotFound],
      409: [paymentClosed],
      502: [gatewayUnavailable],
    },
  },
  {
    method: 'post', path: '/orders/{token}/simulate', tag: tags.checkout, text: texts.simulate,
    body: { schema: simulateOutcomeSchema, example: { outcome: 'approved' } },
    success: 200, response: 'PaymentOrder',
    errors: {
      404: [ErrorIdEnum.simulatorDisabled, orderNotFound],
      409: [paymentClosed],
      502: [gatewayUnavailable],
    },
  },
  {
    method: 'post', path: '/webhooks/payments', tag: tags.webhooks, text: texts.webhook,
    header: {
      name: WEBHOOK_SIGNATURE_HEADER,
      description: params.signature,
      example: 't=1767225600,v1=hmac-sha256-em-hexadecimal',
    },
    body: {
      schema: webhookSchema,
      example: {
        id: 'evt_0001',
        data: { id: 'payments_0001', status: 'approved', amount: 209.8, currency: 'BRL' },
      },
    },
    success: 204,
    errors: {
      401: [ErrorIdEnum.invalidSignature],
      404: [ErrorIdEnum.paymentNotFound],
      422: [ErrorIdEnum.amountMismatch],
      502: [gatewayUnavailable],
    },
  },
  {
    method: 'post', path: '/auth/login', tag: tags.auth, text: texts.login,
    body: { schema: loginSchema, example: { username: 'usuario', password: 'senha' } },
    success: 200, response: 'Session', errors: { 401: [ErrorIdEnum.invalidCredentials] },
  },
  {
    method: 'get', path: '/auth/me', tag: tags.auth, text: texts.getMe, isPrivate: true,
    success: 200, response: 'User', errors: { 401: [ErrorIdEnum.invalidSession] },
  },
  {
    method: 'get', path: '/admin/dashboard', tag: tags.dashboard, text: texts.getDashboard,
    isPrivate: true, query: getDashboardSchema, success: 200, response: 'Dashboard',
  },
  {
    method: 'get', path: '/admin/products', tag: tags.adminProducts, text: texts.getAdminProducts,
    isPrivate: true, query: getProductsSchema, success: 200, response: 'ProductPage',
  },
  {
    method: 'post', path: '/admin/products', tag: tags.adminProducts, text: texts.createProduct,
    isPrivate: true,
    body: { schema: createProductSchema, example: { ...productExample, stock: 10 } },
    success: 201, response: 'Product', errors: { 400: imageErrors },
  },
  {
    method: 'get', path: '/admin/products/{id}', tag: tags.adminProducts,
    text: texts.getAdminProduct, isPrivate: true,
    success: 200, response: 'Product', errors: { 404: [productNotFound] },
  },
  {
    method: 'put', path: '/admin/products/{id}', tag: tags.adminProducts,
    text: texts.updateProduct, isPrivate: true,
    body: { schema: updateProductSchema, example: productExample },
    success: 200, response: 'Product',
    errors: { 400: imageErrors, 404: [productNotFound], 409: [ErrorIdEnum.stockChanged] },
  },
  {
    method: 'delete', path: '/admin/products/{id}', tag: tags.adminProducts,
    text: texts.deleteProduct, isPrivate: true,
    success: 204, errors: { 404: [productNotFound] },
  },
  {
    method: 'get', path: '/admin/orders', tag: tags.adminOrders, text: texts.getOrders,
    isPrivate: true, query: getOrdersSchema, success: 200, response: 'OrderPage',
  },
  {
    method: 'get', path: '/admin/orders/{id}', tag: tags.adminOrders, text: texts.getOrder,
    isPrivate: true, success: 200, response: 'Order', errors: { 404: [orderNotFound] },
  },
  {
    method: 'patch', path: '/admin/orders/{id}/status', tag: tags.adminOrders,
    text: texts.updateOrderStatus, isPrivate: true,
    body: {
      schema: updateOrderStatusSchema,
      example: { status: 'preparing', message: 'Separando os produtos.' },
    },
    success: 200, response: 'Order',
    errors: {
      404: [orderNotFound],
      409: [ErrorIdEnum.invalidTransition],
      502: [gatewayUnavailable],
    },
  },
  {
    method: 'get', path: '/users', tag: tags.users, text: texts.getUsers, isPrivate: true,
    success: 200, response: 'UserList',
  },
  {
    method: 'post', path: '/users', tag: tags.users, text: texts.createUser, isPrivate: true,
    body: {
      schema: createUserSchema,
      example: { username: 'ana', name: 'Ana Exemplo', password: 'senha' },
    },
    success: 201, response: 'User', errors: { 400: [ErrorIdEnum.usernameTaken] },
  },
  {
    method: 'patch', path: '/users/me/password', tag: tags.users, text: texts.changePassword,
    isPrivate: true,
    body: {
      schema: changePasswordSchema,
      example: { currentPassword: 'senha', newPassword: 'nova-senha' },
    },
    success: 204,
    errors: { 400: [ErrorIdEnum.invalidCurrentPassword], 404: [userNotFound] },
  },
  {
    method: 'get', path: '/users/{id}', tag: tags.users, text: texts.getUser, isPrivate: true,
    success: 200, response: 'User', errors: { 404: [userNotFound] },
  },
  {
    method: 'put', path: '/users/{id}', tag: tags.users, text: texts.updateUser, isPrivate: true,
    body: { schema: updateUserSchema, example: { name: 'Ana Exemplo' } },
    success: 200, response: 'User',
    errors: { 400: [ErrorIdEnum.usernameTaken], 404: [userNotFound] },
  },
  {
    method: 'delete', path: '/users/{id}', tag: tags.users, text: texts.deleteUser,
    isPrivate: true, success: 204,
    errors: { 400: [ErrorIdEnum.userHasDemoItems], 404: [userNotFound] },
  },
];
