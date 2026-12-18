import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { createApi } from './api.js';
function local(server){ server.middlewares.use(createApi()); }
export default defineConfig({ plugins: [sveltekit(),{name:'local-api',configureServer:local,configurePreviewServer:local}] });
