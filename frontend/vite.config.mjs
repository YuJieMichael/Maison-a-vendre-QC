import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resourcePages} from './scripts/resource-pages.mjs';
export default defineConfig(async ({command}) => ({
 plugins: [react(), resourcePages(), ...(command==='serve'&&existsSync(new URL('./preview-plugin.local.mjs',import.meta.url))?[(await import('./preview-plugin.local.mjs')).default()]:[])],
 base: '/', build: {cssTarget:['chrome61','safari13','ios13'],outDir:'../dist',emptyOutDir:true,manifest:true,rolldownOptions:{input:{main:fileURLToPath(new URL('./index.html',import.meta.url)),commercialMetrics:fileURLToPath(new URL('./src/commercial-tool-metrics.ts',import.meta.url))}}}, resolve:{preserveSymlinks:true},
 server:{headers:{'X-Robots-Tag':'noindex, follow'}},
 preview:{headers:{'X-Robots-Tag':'noindex, follow'}},
 test:{include:['tests/**/*.test.{ts,tsx}']},
}));
