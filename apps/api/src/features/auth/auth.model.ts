import { z } from 'zod';
import TEXTS from '../../i18n/index.js';

const { validation: texts } = TEXTS.users;

export const loginSchema = z.object({
  username: z.string().min(1, texts.username),
  password: z.string().min(1, texts.password),
});

export type LoginInput = z.infer<typeof loginSchema>;

export type PublicUser = {
  id: string;
  name: string;
};

export type LoginResponse = {
  accessToken: string;
};
