import type { IHashAdapter } from '../../adapters/types.js';
import { AppError } from '../../utils/AppError.js';
import type {
  ChangePasswordInput,
  CreateUserInput,
  PublicUser,
  UpdateUserInput,
} from './user.model.js';
import type { UserRepository } from './user.repository.js';
import TEXTS from '../../i18n/index.js';
import { ErrorIdEnum } from '../../types/ErrorIdEnum.js';

function toPublicUser(user: { id: string; name: string }): PublicUser {
  return {
    id: user.id,
    name: user.name,
  };
}

export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly hashAdapter: IHashAdapter,
  ) {}

  async getUsers(): Promise<PublicUser[]> {
    const users = await this.userRepository.findAll();
    return users.map(toPublicUser);
  }

  async getUserById(id: string): Promise<PublicUser> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new AppError(404, ErrorIdEnum.userNotFound, TEXTS.users.notFound);
    }

    return toPublicUser(user);
  }

  async createUser(input: CreateUserInput): Promise<PublicUser> {
    const username = input.username.trim().toLowerCase();
    const existing = await this.userRepository.findByUsername(username);

    if (existing) {
      throw new AppError(400, ErrorIdEnum.usernameTaken, TEXTS.users.usernameTaken);
    }

    const passwordHash = await this.hashAdapter.hash(input.password);
    const user = await this.userRepository.create({
      username,
      name: input.name.trim(),
      passwordHash,
    });

    return toPublicUser(user);
  }

  async updateUser(id: string, input: UpdateUserInput): Promise<PublicUser> {
    const existing = await this.userRepository.findById(id);

    if (!existing) {
      throw new AppError(404, ErrorIdEnum.userNotFound, TEXTS.users.notFound);
    }

    let username = existing.username;

    if (input.username) {
      username = input.username.trim().toLowerCase();
      const conflict = await this.userRepository.findByUsername(username);

      if (conflict && conflict.id !== id) {
        throw new AppError(400, ErrorIdEnum.usernameTaken, TEXTS.users.usernameTaken);
      }
    }

    const passwordHash = input.password
      ? await this.hashAdapter.hash(input.password)
      : undefined;

    const user = await this.userRepository.update(id, {
      username,
      name: input.name.trim(),
      passwordHash,
    });

    return toPublicUser(user);
  }

  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new AppError(404, ErrorIdEnum.userNotFound, TEXTS.users.notFound);
    }

    const isValid = await this.hashAdapter.compare(input.currentPassword, user.passwordHash);

    if (!isValid) {
      throw new AppError(400, ErrorIdEnum.invalidCurrentPassword, TEXTS.users.invalidCurrentPassword);
    }

    const passwordHash = await this.hashAdapter.hash(input.newPassword);
    await this.userRepository.update(userId, { passwordHash });
  }

  async deleteUser(id: string): Promise<void> {
    const existing = await this.userRepository.findById(id);

    if (!existing) {
      throw new AppError(404, ErrorIdEnum.userNotFound, TEXTS.users.notFound);
    }

    try {
      await this.userRepository.delete(id);
    } catch {
      throw new AppError(
        400,
        ErrorIdEnum.userHasDemoItems,
        TEXTS.users.hasDemoItems,
      );
    }
  }
}
