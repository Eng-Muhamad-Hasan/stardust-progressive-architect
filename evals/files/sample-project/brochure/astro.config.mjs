import { defineConfig } from 'astro/config';

// The kiosk in the shop keeps its page open all day, so a style edit reloads
// the whole page there instead of being swapped in.
const reloadOnStyleEdit = {
  name: 'reload-on-style-edit',
  handleHotUpdate({ file, server }) {
    if (file.endsWith('.css')) {
      server.ws.send({ type: 'full-reload' });
      return [];
    }
  },
};

export default defineConfig({
  site: 'https://fernhill.example',
  vite: { plugins: [reloadOnStyleEdit] },
});
