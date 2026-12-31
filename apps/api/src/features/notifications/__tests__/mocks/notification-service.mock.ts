import { jest } from '@jest/globals';
import type { NotificationService } from '../../notification.service.js';

export const createNotificationServiceMock = () =>
  ({
    sendOrderPaid: jest.fn<NotificationService['sendOrderPaid']>(async () => undefined),
    sendOrderShipped: jest.fn<NotificationService['sendOrderShipped']>(async () => undefined),
  }) as unknown as jest.Mocked<NotificationService>;
