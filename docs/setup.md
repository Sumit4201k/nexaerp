# Setup guide

## Requirements

- Node.js 20+
- npm 10+
- MySQL 8+ or MariaDB 10.6+

## Local configuration

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL` to a database the development server can access.
4. Generate the Prisma client with `npx prisma generate`.
5. Synchronize the schema with `npx prisma db push`.
6. Start the app with `npm run dev`.

`prisma db push` is convenient for local development. Use reviewed migrations for shared or production databases.

## Validate changes

Run the following before opening a pull request or deploying:

```bash
npm run lint
npm run build
```

## Database notes

The Prisma schema declares a MySQL datasource and models organizations, users, roles, permissions, inventory, warehouses, customers, suppliers, employees, and audit logs. Keep connection credentials in `.env`; it is excluded from version control.
