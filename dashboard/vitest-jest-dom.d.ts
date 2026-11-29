import 'vitest';
import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers';

// Vitest 5 reads custom matcher types from `Matchers<R, T>` only. The jest-dom
// declaration targets the old `Assertion<T>` and `jest.Matchers` interfaces.
declare module 'vitest' {
  interface Matchers<R, T> extends TestingLibraryMatchers<any, R> {}
}
