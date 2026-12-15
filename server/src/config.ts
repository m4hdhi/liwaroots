export type Config = {
  port: number
  databasePath: string
  corsOrigins: string[]
  farmerInviteCode: string | undefined
  publicAppUrl: string
  trustProxy: boolean
  demoTtlDays: number
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  return {
    port: Number(env.PORT) || 8787,
    databasePath: env.DATABASE_PATH || './data/liwaroots.db',
    corsOrigins: (env.CORS_ORIGINS || 'https://tatweer.pagik.eu,http://localhost:5173,http://localhost:4173')
      .split(',').map(origin => origin.trim().replace(/\/$/, '')).filter(Boolean),
    farmerInviteCode: env.FARMER_INVITE_CODE?.trim() || undefined,
    publicAppUrl: (env.PUBLIC_APP_URL || 'https://tatweer.pagik.eu').replace(/\/$/, ''),
    trustProxy: env.TRUST_PROXY === '1' || env.TRUST_PROXY === 'true',
    demoTtlDays: Number(env.DEMO_TTL_DAYS) || 7,
  }
}

export const version = '1.0.0'
