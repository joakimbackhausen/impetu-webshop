# Impetu ApS

Website for Impetu ApS - specialist i redskaber til gravemaskiner, minilæssere og traktorer. Produktdata hentes fra impetu-webshop.dk.

## Tech Stack

- **Frontend**: React 19 + TypeScript, Wouter routing, TanStack Query, Tailwind CSS v4, shadcn/ui (New York), Framer Motion
- **Backend**: Express.js + TypeScript (ESM), Node.js
- **Database**: PostgreSQL + Drizzle ORM (pt. bruges in-memory storage)
- **Build**: Vite (client), esbuild (server)

## Kommandoer

```bash
npm run dev          # Start dev server (Express + Vite HMR) på port 3000
npm run build        # Byg til produktion (client → dist/public, server → dist/index.cjs)
npm run start        # Start produktion server
npm run check        # TypeScript type check
npm run db:push      # Push Drizzle schema til database
```

## Projektstruktur

```
client/              # React frontend
  src/
    pages/           # Sider: Home, Machines, MachineDetail, About, Contact
    components/      # Header, Footer, SmartImage + ui/ (shadcn)
    hooks/           # use-mobile, use-toast
    lib/             # queryClient, utils
server/              # Express backend
  index.ts           # App entry point
  routes.ts          # API endpoints
  scraper.ts         # Produktdata scraper
  vite.ts            # Vite dev middleware
  static.ts          # Statisk filservering (prod)
  storage.ts         # In-memory storage
shared/
  schema.ts          # Drizzle ORM schema (users tabel)
script/
  build.ts           # Build script (esbuild + Vite)
```

## API

- `GET /api/products` - Scraper henter fra `impetu-webshop.dk` JSON API (cache: 10 min)
- `GET /api/products/:id` - Hent enkelt produkt
- `GET /api/categories` - Hent produktkategorier

## Ruter (frontend)

- `/` - Forside
- `/shop` - Produkt-oversigt
- `/produkt/:id` - Produktdetaljer
- `/om-os` - Om os
- `/kontakt` - Kontakt

## Branding

- **Farver**: `#E30613` (rød, primær) + `#3D4F65` (dark slate, header) + `#2D3748` (mørk)
- **Kontakt**: +45 21479746 / mk@impetu.dk
- **Adresse**: Bromøllevej 21a, 8830 Tjele
- **CVR**: 35030476

## Environment Variables

- `PORT` - Server port (default: 5000)
- `NODE_ENV` - development/production
- `DATABASE_URL` - PostgreSQL connection string

## Deploy (Railway)

Projektet er konfigureret til Railway via `railway.json`. Nixpacks bygger automatisk.
Tilføj en PostgreSQL plugin i Railway for database. `DATABASE_URL` sættes automatisk.
