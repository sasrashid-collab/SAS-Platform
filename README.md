# Shadman AI Platform

**Turn ideas into digital products with AI.**

Shadman AI Platform is an evolving AI product-platform project focused on helping people create digital products such as applications, websites and games.

## Current project

- Frontend: React, TypeScript and Vite.
- Server: Node.js with Express.
- AI integration: Google Gemini SDK is present in the project dependencies.
- The repository is under active development. Some screens and flows are prototypes and must not be treated as production-ready services.
- Authentication, user data isolation, billing, payment verification, marketplace transactions and production hosting still require implementation and end-to-end verification.

## Run locally

Requirements: a supported Node.js LTS release and npm.

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run lint
npm run build
npm start
```

## Development principles

- Preserve the existing project and its working features; do not restart from scratch.
- Keep secrets on the server and out of browser storage.
- Do not display simulated payments, fabricated receipts or unverified provider status as real.
- Verify authentication, authorization, data isolation and payment flows before public launch.
- Keep the platform multilingual, with strong Kurdish support.

## Status

This is a development project. A public beta will be announced only after the core security, backend and deployment checks pass.
