import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global capture-phase asset fallback for GitHub Pages (/docs, root, or raw branch hosting)
if (typeof window !== 'undefined') {
  const triedMap = new WeakMap<Element, Set<string>>();

  window.addEventListener(
    'error',
    (event) => {
      const target = event.target as HTMLElement | null;
      if (!target || (target.tagName !== 'IMG' && target.tagName !== 'VIDEO')) {
        return;
      }
      const el = target as HTMLImageElement | HTMLVideoElement;
      const cur = el.getAttribute('src') || el.src || '';
      const match = cur.match(/assets\/aistudio\/[^?#]+/);
      const isCloudFrontIntro = cur.includes('hf_20260922_195107_ed3f055a-3a13-4a71-b743-e10310454246.mp4');
      const isCloudFrontBloom = cur.includes('hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4');

      if (!match && !isCloudFrontIntro && !isCloudFrontBloom) {
        return;
      }

      let tried = triedMap.get(el);
      if (!tried) {
        tried = new Set<string>();
        triedMap.set(el, tried);
      }
      tried.add(cur);

      const rel = match
        ? match[0]
        : isCloudFrontIntro
          ? 'assets/aistudio/intro_film.mp4'
          : 'assets/aistudio/liquid_bloom.mp4';

      const candidates: string[] = [
        `./${rel}`,
        `../public/${rel}`,
        `./public/${rel}`,
        `../${rel}`,
      ];

      if (rel.endsWith('intro_film.mp4')) {
        candidates.unshift(
          'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260922_195107_ed3f055a-3a13-4a71-b743-e10310454246.mp4'
        );
      } else if (rel.endsWith('liquid_bloom.mp4')) {
        candidates.push(
          'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4'
        );
      }

      if (window.location.hostname.endsWith('github.io')) {
        const owner = window.location.hostname.split('.')[0];
        const parts = window.location.pathname.split('/').filter(Boolean);
        const repo = parts[0] && parts[0] !== 'docs' ? parts[0] : '';
        if (owner && repo) {
          candidates.push(`https://raw.githubusercontent.com/${owner}/${repo}/main/public/${rel}`);
          candidates.push(`https://raw.githubusercontent.com/${owner}/${repo}/master/public/${rel}`);
          candidates.push(`https://raw.githubusercontent.com/${owner}/${repo}/main/docs/${rel}`);
        }
      }

      for (const nextUrl of candidates) {
        if (!tried.has(nextUrl)) {
          tried.add(nextUrl);
          el.setAttribute('src', nextUrl);
          if (el.tagName === 'VIDEO') {
            const vid = el as HTMLVideoElement;
            vid.muted = true;
            vid.defaultMuted = true;
            vid.playsInline = true;
            vid.load();
            vid.play().catch(() => {});
          }
          break;
        }
      }
    },
    true
  );
}

createRoot(document.getElementById('root')!).render(<App />);

