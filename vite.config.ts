import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Com domínio customizado (public/CNAME) o site fica na raiz do domínio.
// Sem ele, o GitHub Pages serve em https://nicolasltb.github.io/portifolio/.
const hasCustomDomain = existsSync('public/CNAME');

export default defineConfig(({ command }) => ({
  base: command === 'build' && !hasCustomDomain ? '/portifolio/' : '/',
  plugins: [react()],
}));
