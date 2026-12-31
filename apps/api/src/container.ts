import { env } from './config/env.js';
import { BcryptHashAdapter, JwtAdapter, createPrismaClient } from './adapters/index.js';
import { AuthRepository } from './features/auth/auth.repository.js';
import { AuthService } from './features/auth/auth.service.js';
import { AuthController } from './features/auth/auth.controller.js';
import { UserRepository } from './features/users/user.repository.js';
import { UserService } from './features/users/user.service.js';
import { UserController } from './features/users/user.controller.js';
import { DemoRepository } from './features/demo/demo.repository.js';
import { DemoService } from './features/demo/demo.service.js';
import { DemoController } from './features/demo/demo.controller.js';
import { ImageRepository } from './features/images/image.repository.js';
import { ImageService } from './features/images/image.service.js';
import { ProductRepository } from './features/products/product.repository.js';
import { ProductService } from './features/products/product.service.js';
import { ProductController } from './features/products/product.controller.js';

export type AppContainer = ReturnType<typeof createContainer>;

export function createContainer() {
  const prisma = createPrismaClient();
  const hashAdapter = new BcryptHashAdapter(env.bcryptSaltRounds);
  const jwtAdapter = new JwtAdapter(env.jwtSecret, env.jwtExpiresIn);

  const authRepository = new AuthRepository(prisma);
  const userRepository = new UserRepository(prisma);
  const demoRepository = new DemoRepository(prisma);
  const imageRepository = new ImageRepository(prisma);
  const productRepository = new ProductRepository(prisma);

  const authService = new AuthService(authRepository, hashAdapter, jwtAdapter);
  const userService = new UserService(userRepository, hashAdapter);
  const demoService = new DemoService(demoRepository);
  const imageService = new ImageService(imageRepository, env.apiUrl);
  const productService = new ProductService(productRepository, imageService);

  const authController = new AuthController(authService);
  const userController = new UserController(userService);
  const demoController = new DemoController(demoService);
  const productController = new ProductController(productService);

  return {
    prisma,
    hashAdapter,
    jwtAdapter,
    authController,
    userController,
    demoController,
    imageService,
    productController,
  };
}
