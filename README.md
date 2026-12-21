# KurdKod Platform

**AI-powered tools for turning ideas into digital products.**

KurdKod Platform is an in-development product platform focused on helping people create websites, applications, games, and other digital products with AI assistance.

## Current technology

- React 19 and TypeScript
- Vite 6
- Express backend (Node.js)
- Supabase authentication and database foundation
- Multilingual interface foundations for Kurdish, Arabic, and English

## Development

Requirements: Node.js 22 and npm.

```bash
npm ci
npm run dev
```

Production verification:

```bash
npm run lint
npm run build
```

## Project status

This repository is under active development. Authentication, authorization, data persistence, billing, marketplace operations, and production hosting are being reviewed and completed in stages. Do not treat demo UI, local browser data, or payment-request previews as production payment processing.

## Security notes

- Keep all server secrets outside frontend code and browser storage.
- Use Supabase Row Level Security and server-side role checks for protected data and owner actions.
- Never treat a locally generated invoice reference or uploaded receipt image as proof that a payment has been verified.
