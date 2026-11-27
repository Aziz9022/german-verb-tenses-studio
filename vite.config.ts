import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

/**
 * Serves the original Calibre textbook directory (`3xnwq2e8_files/`) during dev/preview
 * and copies it into `dist/` during build so original resources are never duplicated in source.
 */
function textbookAssetsPlugin(): Plugin {
  const rootDir = process.cwd();
  const sourceDir = path.resolve(rootDir, '3xnwq2e8_files');
  let outDir = path.resolve(rootDir, 'dist');

  const serveMiddleware = (req: { url?: string }, res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (b?: Buffer) => void }, next: () => void) => {
    const rawUrl = req.url?.split('?')[0] ?? '';
    const marker = '/3xnwq2e8_files/';
    const idx = rawUrl.indexOf(marker);
    if (idx === -1) {
      next();
      return;
    }
    const relPath = decodeURIComponent(rawUrl.slice(idx + marker.length));
    const targetPath = path.resolve(sourceDir, relPath);
    if (!targetPath.startsWith(sourceDir) || !fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) {
      next();
      return;
    }
    const ext = path.extname(targetPath).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    res.end(fs.readFileSync(targetPath));
  };

  return {
    name: 'textbook-assets-plugin',
    configResolved(config) {
      outDir = path.resolve(rootDir, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use(serveMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveMiddleware);
    },
    closeBundle() {
      if (!fs.existsSync(outDir)) return;
      fs.writeFileSync(path.resolve(outDir, '.nojekyll'), '');
      if (!fs.existsSync(sourceDir)) return;
      const destDir = path.resolve(outDir, '3xnwq2e8_files');
      fs.cpSync(sourceDir, destDir, { recursive: true });
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  plugins: [react(), textbookAssetsPlugin()],
});
