import { configure } from '@testing-library/react';
import '@testing-library/jest-dom/jest-globals';
import { TextDecoder, TextEncoder } from 'node:util';

Object.assign(globalThis, { TextEncoder, TextDecoder });

configure({ asyncUtilTimeout: 3000 });
