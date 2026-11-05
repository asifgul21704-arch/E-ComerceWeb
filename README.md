# E-Commerce Web Platform

An e-commerce web application built with React, TypeScript, Redux Toolkit, and an Express.js server.

## Technology

- React and TypeScript
- Vite
- Redux Toolkit and React Redux
- React Router
- Node.js and Express
- JWT and bcryptjs
- Tailwind CSS

## Local setup

```bash
npm install
npm run dev
```

## Build and checks

```bash
npm run lint
npm run build
npm start
```

## Security

Store secrets and environment-specific configuration outside source control. Use server-side environment variables for signing keys and private credentials. Do not expose private values through variables prefixed with `VITE_`.

## Verification status

The package manifest confirms the frontend and Express-related dependencies. Confirm persistence, API authorization, and deployment behavior with runtime tests before describing the project as a complete MERN application.
