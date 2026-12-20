import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const { VITE_SUPABASE_PUBLISHABLE_KEY } = loadEnv(mode, process.cwd(), 'VITE_SUPABASE_');
  const key = VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (key && !key.startsWith('sb_publishable_')) {
    throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY requires a Supabase publishable key (sb_publishable_…).');
  }

  return {
    base: './',
    esbuild: { jsx: 'automatic' },
  };
});
