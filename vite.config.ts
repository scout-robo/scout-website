import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Serves public/roi/index.html at /roi/ during development.
// (Static hosts resolve directory indexes automatically in production,
// but Vite's dev server would otherwise fall back to the SPA homepage.)
const roiDirectoryIndex = () => ({
  name: 'roi-directory-index',
  configureServer(server: any) {
    server.middlewares.use((req: any, res: any, next: any) => {
      const [path] = (req.url || '').split('?');
      if (path === '/roi') {
        res.statusCode = 301;
        res.setHeader('Location', '/roi/');
        res.end();
        return;
      }
      if (path === '/roi/') {
        req.url = '/roi/index.html';
      }
      next();
    });
  },
});

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), roiDirectoryIndex()],
  // Using './' ensures assets are loaded relatively, 
  // which prevents 404s if the site is at sahayai.com/scout-website/
  base: './', 
  server: {
    port: 3000
  }
});