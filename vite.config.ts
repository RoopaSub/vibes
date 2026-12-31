import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const link = 'inline-flex min-h-11 items-center px-3 rounded-md hover:text-lotus-deep aria-[current]:underline underline-offset-8 decoration-2 decoration-lotus';
const menu = ['Zen', 'Stories', 'Thoughts', 'Experiences', 'Jokes', 'Discussions']
  .map((name) => `<li><a class="${link}" href="/${name.toLowerCase()}">${name}</a></li>`).join('');

const header = `
<a class="skip" href="#main">Skip to the page</a>
<header class="site-header relative z-20 mx-auto flex w-full max-w-[1400px] items-center justify-between gap-6 px-5 py-3 md:px-10 md:py-5">
  <a href="/" class="inline-flex min-h-11 items-center gap-3 font-display text-2xl font-600"><img src="/favicon.svg" width="34" height="34" alt="">Vibes</a>
  <button id="menu-button" type="button" class="button-quiet lg:hidden" aria-expanded="false" aria-controls="menu">Menu</button>
  <nav id="menu" aria-label="Main">
    <ul class="flex flex-col lg:flex-row">${menu}<li><a class="${link}" href="/breathe">Breathe</a></li><li><a class="${link}" href="/yoga">Yoga</a></li></ul>
  </nav>
</header>`;

const footer = `
<footer class="bg-deep text-mist">
  <div class="mx-auto grid max-w-[1400px] gap-8 px-5 py-12 md:grid-cols-[1.4fr_1fr] md:px-10 md:py-16">
    <div class="max-w-[52ch]">
      <h2 class="font-display text-2xl text-white">If you need help now</h2>
      <p class="mt-3">Vibes is a personal site. It does not replace care from a doctor, therapist or counsellor. If you or someone near you is in danger, call your local emergency number.</p>
      <p class="mt-3"><a class="font-700 text-white underline underline-offset-4" href="https://findahelpline.com" rel="noopener">Find a free helpline in your country</a></p>
    </div>
    <div class="md:justify-self-end md:text-right">
      <p>Written and looked after by Roopa Subramanian</p>
      <p class="mt-1"><a class="inline-flex min-h-11 items-center underline underline-offset-4" href="https://roopasubramanian.com">Visit Roopa’s main site</a></p>
    </div>
  </div>
</footer>`;

const head = (title: string, about: string) => `
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${about}">
<meta name="theme-color" content="#cfdfdc">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${about}">
<meta property="og:url" content="https://vibes.roopasubramanian.com/">
<meta property="og:image" content="https://vibes.roopasubramanian.com/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/src/style.css">`;

export default defineConfig({
  plugins: [
    tailwindcss(),
    {
      name: 'shared-parts',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html
          .replace(/<!-- head: (.+?) \| (.+?) -->/, (_, title, about) => head(title, about))
          .replace('<!-- header -->', header)
          .replace('<!-- footer -->', footer),
      },
    },
  ],
  build: { rollupOptions: { input: ['index.html', 'shelf.html', 'post.html', 'breathe.html', 'yoga.html', 'studio.html', '404.html'] } },
});
