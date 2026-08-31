export type Env = {
  DB: D1Database;
  MEDIA: R2Bucket;
  AI: Ai;
  APP_ENV: string;
  SOURCE_IMAGE_RETENTION_DAYS: string;
  STORE_SOURCE_IMAGES?: string;
  AI_MODEL?: string;
  AMAP_WEB_KEY?: string;
  CLERK_PUBLISHABLE_KEY?: string;
  CLERK_SECRET_KEY?: string;
  CLERK_JWT_KEY?: string;
  CLERK_AUTHORIZED_PARTIES?: string;
};
