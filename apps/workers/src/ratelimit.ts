import type { Env } from "./env";

function toInt(value: string | undefined, fallback: number): number {
    const parsed = Number.parseInt(value ?? "", 10);
    return Number.isFinite(parsed) ? parsed : fallback;
}

// Hash de la IP para poder limitar sin almacenar datos personales en claro.
export async function hashIp(ip: string, salt: string): Promise<string> {
    const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(`${salt}:${ip}`),
    );
    return [...new Uint8Array(digest)]
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");
}

export type RateLimitResult =
    | { ok: true }
    | { ok: false; retryAfter: number };

// Límite sencillo basado en D1: una firma cada N segundos y un máximo diario
// por IP. Para el volumen de un libro de visitas es más que suficiente.
export async function checkRateLimit(
    db: D1Database,
    ipHash: string,
    env: Env,
): Promise<RateLimitResult> {
    const now = Math.floor(Date.now() / 1000);
    const windowSeconds = Math.max(0, toInt(env.RATE_LIMIT_SECONDS, 30));
    const perDay = Math.max(0, toInt(env.RATE_LIMIT_PER_DAY, 50));

    if (windowSeconds > 0) {
        const last = await db
            .prepare(
                `SELECT created_at
                 FROM messages
                 WHERE ip_hash = ? AND created_at > ?
                 ORDER BY created_at DESC
                 LIMIT 1`,
            )
            .bind(ipHash, now - windowSeconds)
            .first<{ created_at: number }>();

        if (last != null) {
            return {
                ok: false,
                retryAfter: Math.max(1, last.created_at + windowSeconds - now),
            };
        }
    }

    if (perDay > 0) {
        const row = await db
            .prepare(
                `SELECT COUNT(*) AS total
                 FROM messages
                 WHERE ip_hash = ? AND created_at > ?`,
            )
            .bind(ipHash, now - 86_400)
            .first<{ total: number }>();

        if ((row?.total ?? 0) >= perDay) {
            return { ok: false, retryAfter: 3600 };
        }
    }

    return { ok: true };
}
