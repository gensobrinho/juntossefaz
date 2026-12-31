import { z } from 'zod';
import TEXTS from '../../i18n/index.js';

const { validation: texts } = TEXTS.users;

export const createUserSchema = z.object({
  username: z.string().min(1, texts.username),
  name: z
    .string()
    .min(1, texts.name)
    .regex(/^[A-Za-zÀ-ÿ\s]+$/, texts.nameLetters),
  password: z.string().min(1, texts.password),
});

export const updateUserSchema = z.object({
  username: z.string().min(1, texts.username).optional(),
  name: z
    .string()
    .min(1, texts.name)
    .regex(/^[A-Za-zÀ-ÿ\s]+$/, texts.nameLetters),
  password: z.string().min(1).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, texts.currentPassword),
  newPassword: z.string().min(1, texts.newPassword),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export type PublicUser = {
  id: string;
  name: string;
};
