import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });

// Copy core HTML and CSS files
fs.copyFileSync(path.join(rootDir, 'index.html'), path.join(distDir, 'index.html'));
fs.copyFileSync(path.join(rootDir, 'styles.css'), path.join(distDir, 'styles.css'));

// Copy pure JavaScript modules
const jsSrc = path.join(rootDir, 'js');
const jsDest = path.join(distDir, 'js');
if (fs.existsSync(jsSrc)) {
  fs.cpSync(jsSrc, jsDest, { recursive: true });
}

// Copy public assets (logo, PWA icons, manifest, service worker)
const publicSrc = path.join(rootDir, 'public');
if (fs.existsSync(publicSrc)) {
  fs.cpSync(publicSrc, distDir, { recursive: true });
}

console.log('Built pure HTML, CSS, and JavaScript bundle into dist/');
