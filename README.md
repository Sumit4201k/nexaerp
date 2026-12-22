# NexaERP – Multi-Module Business ERP & CRM Platform

**Live Demo:** https://nexaerp-plum.vercel.app

NexaERP is a responsive, multi-industry business ERP and CRM platform built with Next.js, React, TypeScript, Tailwind CSS, and Prisma.

It uses a business-category switcher to tailor the visible navigation, dashboard metrics, and available modules for retail, manufacturing, distribution, professional services, hospitality, healthcare, construction, and enterprise operations.

## Highlights

- Industry-aware module configuration with persistent browser preferences
- Dashboard, POS, accounting, procurement, inventory, CRM, HR, payroll, projects, logistics, quality, reports, and administration screens
- Responsive dark UI built with Tailwind CSS and Lucide icons
- Prisma data model for MySQL-compatible databases
- One-click demo entry from the login screen

## Tech stack

| Area | Technology |
| --- | --- |
| Application | Next.js 16, React 19, TypeScript |
| UI | Tailwind CSS 4, Lucide React |
| Data | Prisma 7, MySQL/MariaDB |
| Tooling | ESLint, Turbopack |

## Quick start

### Prerequisites

- Node.js 20 or later
- npm
- A MySQL or MariaDB database if you intend to use Prisma-backed features

### Install and run

```bash
git clone <your-repository-url>
cd nexaerp
npm install
```

Create `.env` from the example and provide your database connection string:

```bash
copy .env.example .env
```

```env
DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/DATABASE"
```

Then generate the Prisma client, apply the schema, and start the development server:

```bash
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run build
npm run start
```

## Documentation

- [Setup guide](docs/setup.md)
- [Architecture guide](docs/architecture.md)

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the local development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project status

The application currently provides a polished ERP interface and local category/module state. Review and harden authentication, authorization, API routes, validation, auditing, and production database workflows before deploying it as a business system.

