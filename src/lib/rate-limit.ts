import { prisma } from "@/lib/prisma";

export async function enforceRateLimit(key: string, limit: number, windowMs: number) {
  const windowStart = new Date(Date.now() - windowMs);
  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    INSERT INTO "RateLimitBucket" ("key", "count", "windowStart")
    VALUES (${key}, 1, NOW())
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE
        WHEN "RateLimitBucket"."windowStart" < ${windowStart} THEN 1
        ELSE "RateLimitBucket"."count" + 1
      END,
      "windowStart" = CASE
        WHEN "RateLimitBucket"."windowStart" < ${windowStart} THEN NOW()
        ELSE "RateLimitBucket"."windowStart"
      END
    RETURNING "count"
  `;
  return rows[0].count <= limit;
}
