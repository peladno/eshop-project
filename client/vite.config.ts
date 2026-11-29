import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Equivalent to Next.js `optimizePackageImports: ['lucide-react']`
 * (Vercel `bundle-barrel-imports` rule): rewrites barrel imports from
 * `lucide-react` into direct icon module imports while preserving full
 * TypeScript `.d.ts` resolution.
 */
function optimizeLucideImports(): Plugin {
  const toKebabCase = (name: string) =>
    name
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .replace(/([a-zA-Z])([0-9])/g, '$1-$2')
      .toLowerCase();

  return {
    name: 'optimize-lucide-imports',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('/src/') || !code.includes('lucide-react')) {
        return null;
      }

      const rewritten = code.replace(
        /import\s*\{([^}]+)\}\s*from\s*['"]lucide-react['"];?/g,
        (_match, specifiers: string) => {
          return specifiers
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean)
            .map((part) => {
              const [imported, local] = part.split(/\s+as\s+/).map((s) => s.trim());
              const alias = local || imported;
              const iconFile = toKebabCase(imported);
              return `import ${alias} from 'lucide-react/dist/esm/icons/${iconFile}.js';`;
            })
            .join('\n');
        }
      );

      return rewritten === code ? null : { code: rewritten, map: null };
    },
  };
}

export default defineConfig({
  plugins: [optimizeLucideImports(), react(), tailwindcss()],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/') ||
            id.includes('node_modules/react-router')
          ) {
            return 'react-vendor';
          }
        },
      },
    },
  },
});
