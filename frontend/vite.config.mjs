import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {existsSync} from 'node:fs';
import {resourcePages} from './scripts/resource-pages.mjs';
export default defineConfig(async ({command}) => ({
 plugins: [react(), resourcePages(), ...(command==='serve'&&existsSync(new URL('./preview-plugin.local.mjs',import.meta.url))?[(await import('./preview-plugin.local.mjs')).default()]:[])],
 base: '/', build: {outDir:'../dist',emptyOutDir:true,manifest:true}, resolve:{preserveSymlinks:true},
 server:{headers:{'X-Robots-Tag':'noindex, follow'}},
 preview:{headers:{'X-Robots-Tag':'noindex, follow'}},
 test:{include:['tests/**/*.test.{ts,tsx}']},
}));
