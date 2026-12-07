# 云宠小窝 (Cloud Pet Home)

A healing virtual pet raising game. Complete tasks to adopt a pet, name it,
care for it, play mini-games with it, and collect outfits, furniture and
memories on the pet's own profile page.

> **Snapshot note:** this repository is a code snapshot of the 云宠小窝
> project as of 2026-12-07. The live, playable version runs as a hosted
> web app (Muse Space, slug `yun-chong-xiao-wo`) and is the source of truth
> for day-to-day development. The game is under active nightly development;
> this snapshot will be updated as the project evolves.

## The game

- **Adoption:** finish 3 preparation tasks (nest / bowl / toy) to earn 50
  starter bone coins, then choose from 14 adoptable pets, give yours a name
  and a message, and receive a permanent adoption certificate.
- **Care:** five stats (hunger / mood / cleanliness / energy / health) that
  decay over real time. Feed (12 foods, species favourites), bubble bath
  (pop 12 bubbles), petting (head / chin / belly), tuck-in with dream-talk
  bubbles, pet hospital (daily check-up report, vaccination book, gentle
  cold care that never touches any stat).
- **Play:** 4 mini-games — catch snacks, teaser wand, find the snack,
  ball-catching contest — with a gentle daily coin cap of 200.
- **Growth:** 3 life stages (cub < 3 days / juvenile 3–7 days / adult ≥ 7
  days) with distinct looks, lines and behaviours; intimacy Lv1–Lv10;
  4 talents (shake / spin / roll / sing, adapted per species).
- **Collection:** shop with foods, outfits (3 slots, visibly worn) and
  furniture (really placed in the room), a finds album (ordinary, limited
  and visitor-gift sections), 3 secret favourite recipes, weekly goals and
  a 17-item achievement wall.
- **Longing:** offline settlement with kind decay caps, 72 first-person
  "while you were away" stories, 4 named visitor friends who drop by with
  gifts, daily tasks, birthdays and adoption anniversaries, walks in the
  little park, grooming, and WebAudio-synthesised background music
  (zero audio files, default off).

### Healing rules (never broken)

- The pet never dies, never runs away, and there is no punishment.
- Low stats only make the pet act clingy; coming back is always rewarded,
  never penalised.
- No ads, no pay-to-win, no random-draw duplicates without compensation.

### The 14 pets

Orange cat, cow cat, calico cat, cream dog, chocolate dog, lop rabbit,
hamster, talking parrot, call duck, chinchilla, ferret, hedgehog, land
tortoise and goldfish — each with its own personality and at least one
species-unique mechanic (duck swimming, chinchilla dust bath instead of
water, ferret stealing socks into a secret nest, hedgehog curling into a
ball when shy, tortoise sunbathing with half-rate stat decay and winter
hibernation, goldfish living in a tank with tap-the-glass interaction).

## Tech stack

- **Client:** React 19 + TypeScript, hand-drawn SVG pets and furniture
  (`client/src/PetSvg.tsx`, `client/src/views/*`), Tailwind CSS 4.
  Music and sound effects are synthesised live with WebAudio
  (`client/src/sound.ts`) — no audio files, no copyrighted assets.
- **Server:** TypeScript server actions (`server/src/actions.ts`, 48
  published actions) over a Drizzle ORM schema (`server/src/schema.ts`,
  migrations in `drizzle/`). Core settlement logic lives in
  `server/src/game.ts` (`settle()`, `offlineDecay()`, `hoursBelow25()`,
  `gameCoinReward()`).
- **Runtime:** Bun 1.3.10 (`bun run build`, `bun run typecheck`).
  The hosted version runs on the Muse Space TypeScript runtime
  (see `space.json`); the save is a single server-side row.
- **Time:** all daily resets (tasks, coin caps, greetings, visitors) use
  the Asia/Shanghai calendar day.

## Run it locally

```bash
bun install
bun run typecheck
bun run build
```

Then serve `client/dist` and run the server bundle from `server/dist`
against a SQLite database created from the `drizzle/` migrations.
A fresh database starts at the onboarding screen (0/3 tasks, 0 coins,
no pet). **Never commit a real `app.db`** — it holds player save data;
it is excluded by `.gitignore` for exactly that reason.

## Project layout

```
client/src/        React app: App, PetSvg, sound, views (Home, Profile,
                   Shop, Tasks, Play, Bath, Care, Photo, ShareCard…)
server/src/        actions.ts (48 server actions), game.ts (settlement,
                   decay, economy), schema.ts (save schema)
drizzle/           SQL migrations for the save table
DATA-PLAN.md       Data model and feature plan (Chinese)
space.json         Space manifest (slug, runtime, entry)
```

## Development

The project is developed in nightly sessions (≥ 2 hours, daily from
00:00 Asia/Shanghai) with real-device-size playtesting before any
delivery. Development log and economy verification live outside this
repository. Contributions are welcome — please keep the healing rules
above intact.
