import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        experience: resolve(__dirname, 'experience.html'),
        projects: resolve(__dirname, 'projects.html'),
        fieldNotes: resolve(__dirname, 'field-notes.html'),
        research: resolve(__dirname, 'research.html'),
        omniCoreResearch: resolve(__dirname, 'omni-core-research.html'),
        wayOfTheTimeResearch: resolve(__dirname, 'way-of-the-time-part-i.html'),
        wayOfTheTimePartTwo: resolve(__dirname, 'way-of-the-time-part-ii.html'),
        wayOfTheTimePartThree: resolve(__dirname, 'way-of-the-time-part-iii.html'),
        wordpressDevelopment: resolve(__dirname, 'wordpress-development.html'),
        conversionApi: resolve(__dirname, 'conversion-api-setup.html'),
        gallery: resolve(__dirname, 'gallery.html')
      }
    }
  }
});
