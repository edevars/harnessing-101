import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: {
    rollupOptions: { input: { main: 'index.html', play: 'play.html' } },
  },
  test: {
    include: ['src/**/*.test.ts', 'bots/**/*.test.ts'],
  },
});
