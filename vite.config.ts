import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from https://himeshahuja.github.io/ai-minesweeper/
export default defineConfig({
  base: '/ai-minesweeper/',
  plugins: [react()],
});
