import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: parseInt(process.env.PORT || '3000'),
  nodeEnv: process.env.NODE_ENV || 'development',

  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET || 'dev-access-secret-change-in-production',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    'dev-refresh-secret-change-in-production',

  accessTokenExpiry: (process.env.ACCESS_TOKEN_EXPIRY || '15m') as
    | string
    | number,
  refreshTokenExpiry: (process.env.REFRESH_TOKEN_EXPIRY || '7d') as
    | string
    | number,

  databasePath: process.env.DATABASE_PATH || './database.sqlite',

  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000'),
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '5'),
};

if (env.nodeEnv === 'production' && (env.jwtAccessSecret.includes('dev-') || env.jwtRefreshSecret.includes('dev-'))) {
  throw new Error('JWT secrets must be defined in environment variables for production');
}
