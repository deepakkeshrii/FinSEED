import { z } from "zod";

/**
 * Validated once at boot by ConfigModule (`validationSchema`). A missing or malformed
 * variable fails startup immediately instead of surfacing as a confusing runtime error
 * later (e.g. a wallet write failing because DATABASE_URL was never actually set).
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  WEB_ORIGIN: z.url().default("http://localhost:3001"),
  DATABASE_URL: z.url(),
  // At least 32 bytes for HS256, per @nestjs/authentication's JwtSignerOptions.key.
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_ISSUER: z.string().default("finseed-api"),
  JWT_AUDIENCE: z.string().default("finseed-web"),
  JWT_ACCESS_TTL: z.string().default("15m"),
});

export type Env = z.infer<typeof envSchema>;
