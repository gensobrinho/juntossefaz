import { Storage } from '../../../shared/utils/storage';
import { AuthManager } from './AuthManager';
import { AuthRepository } from './AuthRepository';

export default new AuthManager(new AuthRepository(), Storage);
