# HopeFoundAgain

HopeFoundAgain is a privacy-first lost-and-found platform that helps people recover lost belongings through community reporting and ownership verification.

Unlike marketplace platforms, HopeFoundAgain is not designed for selling or trading items. Its mission is to safely reconnect lost items with their rightful owners.

## Key Features

- Post found items with hidden sensitive details
- Search lost-and-found listings by location, category, and date
- Submit ownership claims with verification questions
- Finder-controlled claim approval
- Messaging only after successful verification
- Privacy-first design
- Admin moderation tools

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma ORM
- Auth.js (NextAuth v5)
- Cloudinary

## Getting Started

```bash
npm install
cp .env.example .env.local
# Fill in your environment variables
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Build Phases

- **Phase 1** ✅ Foundation — scaffold, schema, homepage
- **Phase 2** — Found item posting + image upload + public listing
- **Phase 3** — Claim system + verification questions
- **Phase 4** — Messaging (unlocks after accepted claim)
- **Phase 5** — Search, filters, admin tools, polish
