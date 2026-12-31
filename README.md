# Vibes

Roopa Subramanian's quiet reading site at https://vibes.roopasubramanian.com: Zen stories, stories, thoughts, experiences, jokes and discussions, with comments, a breathing exercise and a grounding list.

Built with Vite, TypeScript and Tailwind CSS. Hosted on Cloudflare Pages, with Pages Functions for the small API and a D1 database for posts and comments. Every push to `main` deploys automatically.

## Writing and comments

Open https://vibes.roopasubramanian.com/studio and sign in with the studio password. There you can write, edit and delete posts, save drafts, approve comments and read private notes. Nothing in the code needs to change.

The password is the `STUDIO_KEY` secret on the `vibes` Pages project (at least 12 characters). A new password takes effect after the next deployment.

Comments stay hidden until they are approved. Each visitor can send 10 messages a day. No IP address is stored.

## Where things are

- `index.html`, `shelf.html`, `post.html`, `studio.html`: the pages
- `src/`: styles and browser code. Section names and descriptions are in `src/common.ts`
- `functions/`, `server/`: the API
- `migrations/`: the database tables and first posts
- `scripts/draw.mjs`: draws every picture (`npm run draw`)

## Work on it

    npm install
    npm run db:local
    npm run dev

For the studio on your computer, put `STUDIO_KEY=` and any test password of 12 or more characters in `.dev.vars`. That file is never committed.