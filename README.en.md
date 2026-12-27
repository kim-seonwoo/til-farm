[한국어](README.md)

# TIL Farm

**Write what you learned. Grow a sheep.** https://til-farm.web.app

![Seven clay sheep growing from a fluffball to a rare sheep](public/og-en.png)

- **TIL (Today I Learned)**: write one a day. Each day you write grows that week's sheep by one stage, from 1 to 7.
- **Rare sheep**: write all seven days and the sheep takes on that week's colour.
- **WIL (Weekly I Learned)**: look back over the week's TILs and note what you learned, links to share, and what to do next. Finishing it earns your sheep a decoration.
- **Farm**: every sheep you've raised wanders around inside the fence. Give hay on other people's farms and comment on their WILs.
- Available in Korean and English. Dates and weeks follow Korea time (KST).

## Write from Claude Code

Turns what you learned in today's Claude Code session into a TIL draft and opens the write page with it filled in. Requires Node.js. Enter these one at a time in Claude Code:

```
/plugin marketplace add kim-seonwoo/til-farm
/plugin install til-farm@til-farm
```

Then run `/til`, or add a topic, as in `/til why the cache never cleared`.

The draft travels after the `#` in the link, so it only reaches your browser. **Nothing is uploaded to TIL Farm until you press save.** If you've already written today, it is added to the end.

## Try it locally

You need Node 22.12+, Java 11+ and the [Firebase CLI](https://firebase.google.com/docs/cli).

```bash
npm install
npm run demo
```

Open http://localhost:5173/en and choose "Look around with a demo account". It only uses the Firebase emulators on your machine, and the data is gone when you stop it.

| Command | What it does |
|---|---|
| `npm run demo` | Runs everything with sample data |
| `npm test` | Tests the security rules and date logic |
| `npm run build` | Production build, with public pages prerendered to HTML |

## How it's built

React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui and Firebase (Auth, Firestore, Hosting). There is no separate server: `firestore.rules` enforces one TIL a day, writing only within the current week, sheep stages and post visibility.

| Path | Contents |
|---|---|
| `src/pages` | Screens |
| `src/lib` | Data, dates, sheep, translations |
| `src/lib/en.ts` | English copy, keyed by the Korean sentence. A missing translation fails the build |
| `firestore.rules`, `tests` | Security rules and their tests |

## Run your own

1. Create a Firebase project, then turn on **Authentication > Google** and **Firestore**.
2. Add a web app and put its config in `.env.local`, using the names in `.env.example`. `VITE_CONTACT` is the contact email shown in the privacy policy.
3. Replace `til-farm.web.app` with your own address in `index.html`, `scripts/prerender.mjs`, `public/robots.txt` and `public/sitemap.xml`.
4. Pick the project with `firebase use --add`, then deploy:

   ```bash
   npm run build && firebase deploy --only firestore,hosting
   ```

5. Sign in once, then create an empty `admins/{your uid}` document in Firestore to open the reports page.
