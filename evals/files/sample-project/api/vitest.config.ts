import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    env: {
      PORT: '0',
      API_TOKEN: 'FAKE-test-token',
    },
  },
});
