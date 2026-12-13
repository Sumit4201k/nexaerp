import { PrismaClient } from '@prisma/client'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'

const prismaClientSingleton = () => {
  // Parse the DATABASE_URL to extract connection parameters
  const dbUrl = new URL(process.env.DATABASE_URL as string)

  const adapter = new PrismaMariaDb({
    host: dbUrl.hostname,
    port: Number(dbUrl.port) || 3306,
    user: decodeURIComponent(dbUrl.username),
    password: decodeURIComponent(dbUrl.password),
    database: dbUrl.pathname.slice(1),
    connectTimeout: 10000,
    ...(dbUrl.hostname.includes('tidbcloud.com') || dbUrl.searchParams.has('sslaccept')
      ? { ssl: { rejectUnauthorized: false } }
      : {}),
  })

  return new PrismaClient({ adapter })
}

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma