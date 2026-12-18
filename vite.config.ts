import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DOCS_DIR = path.resolve(ROOT_DIR, 'docs');

const MIME_TYPES: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function staticDocsPlugin(): Plugin {
  return {
    name: 'static-docs',
    configureServer(server) {
      server.middlewares.use('/docs', (req, res, next) => {
        const rawUrl = (req.url || '/').split('?')[0];
        const decoded = decodeURIComponent(rawUrl).replace(/^\/+/, '');
        const filePath = path.resolve(DOCS_DIR, decoded);
        if (!filePath.startsWith(DOCS_DIR + path.sep)) {
          res.statusCode = 403;
          res.end('Forbidden');
          return;
        }
        if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
          next();
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
        fs.createReadStream(filePath).pipe(res);
      });
    },
    closeBundle() {
      const distDocs = path.resolve(ROOT_DIR, 'dist/docs');
      if (fs.existsSync(DOCS_DIR)) {
        fs.cpSync(DOCS_DIR, distDocs, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), staticDocsPlugin()],
  server: {
    port: 5173,
    open: false,
  },
});
