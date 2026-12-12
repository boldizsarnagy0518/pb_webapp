import { defineConfig } from 'astro/config';
import base from './astro.config.mjs';
import { productionOrigin } from './scripts/domain.mjs';

export default defineConfig({ ...base, site: productionOrigin() });
