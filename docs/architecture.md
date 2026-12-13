# Architecture guide

## Application structure

```text
app/
  (auth)/          Authentication-facing screens
  dashboard/       ERP module screens and dashboard shell
  layout.tsx       Root layout
  page.tsx         Root redirect
lib/
  businessModules.ts  Business categories and module definitions
  erpContext.tsx      Client-side category and module state
  prisma.ts           Prisma client initialization
prisma/
  schema.prisma       Relational data model
```

## Module configuration

`lib/businessModules.ts` defines the business categories and the modules available to each category. `lib/erpContext.tsx` exposes the selected category and individual module toggles to the dashboard. The dashboard layout uses that state to show only relevant navigation items.

## Data layer

Prisma is configured for MySQL through `DATABASE_URL`. The schema is intentionally separate from the presentation-layer module pages, allowing API and server-side data workflows to be introduced incrementally.

## Production considerations

The current UI is not a complete production ERP backend. A production implementation should add authenticated server actions or route handlers, authorization enforcement, input validation, transaction boundaries, observability, backups, migration review, and security testing.
