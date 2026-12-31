import { jest } from '@jest/globals';

jest.mock('../../../shared/utils/resizeImage', () => ({
  resizeImage: async (file: File) => `data:image/webp;base64,${file.name}`,
}));
