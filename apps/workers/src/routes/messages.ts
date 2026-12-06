import { Hono } from "hono";
import { z } from "zod";
import { messageInputSchema, type Mood } from "../shared";
import { mapIssues } from "../validation";
import { checkRateLimit, hashIp } from "../ratelimit";
import type { AppEnv } from "../env";

const messages = new Hono<AppEnv>();

const listQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(50).default(15),
    offset: z.coerce.number().int().min(0).default(0),
});

type PublicRow = {
    id: number;
    name: string;
    homepage: string | null;
    location: string | null;
    mood: Mood;
    body: string;
    created_at: number;
};

const PUBLIC_COLUMNS = "id, name, homepage, location, mood, body, created_at";

// GET /api/v1/messages?limit=6&offset=0
// Listado público: nunca devuelve emails ni hashes de IP.
messages.get("/", async (c) => {
    const parsed = listQuerySchema.safeParse({
        limit: c.req.query("limit"),
        offset: c.req.query("offset"),
    });

    if (!parsed.success) {
        return c.json(
            {
                success: false,
                message: "Parámetros de paginación inválidos.",
                errors: mapIssues(parsed.error),
            },
            400,
        );
    }

    const { limit, offset } = parsed.data;

    const [list, count] = await Promise.all([
        c.env.DB.prepare(
            `SELECT ${PUBLIC_COLUMNS}
             FROM messages
             ORDER BY created_at DESC, id DESC
             LIMIT ? OFFSET ?`,
        )
            .bind(limit, offset)
            .all<PublicRow>(),
        c.env.DB.prepare("SELECT COUNT(*) AS total FROM messages").first<{
            total: number;
        }>(),
    ]);

    return c.json({
        success: true,
        messages: list.results,
        total: count?.total ?? 0,
        limit,
        offset,
    });
});

// POST /api/v1/messages
messages.post("/", async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = messageInputSchema.safeParse(body);

    if (!parsed.success) {
        return c.json(
            {
                success: false,
                message: "Revisa los campos del formulario.",
                errors: mapIssues(parsed.error),
            },
            400,
        );
    }

    const data = parsed.data;

    // Honeypot: si viene relleno, es un bot. Respondemos genérico.
    if (data.website !== "") {
        return c.json(
            { success: false, message: "Solicitud inválida." },
            400,
        );
    }

    const forwarded = c.req.header("x-forwarded-for")?.split(",")[0]?.trim();
    const ip =
        c.req.header("cf-connecting-ip") ?? forwarded ?? "local";
    const ipHash = await hashIp(
        ip,
        c.env.IP_HASH_SALT ?? "guesbook-demo-salt",
    );

    const limited = await checkRateLimit(c.env.DB, ipHash, c.env);
    if (!limited.ok) {
        return c.json(
            {
                success: false,
                message: `Espera ${limited.retryAfter} segundo(s) antes de volver a firmar.`,
            },
            429,
            { "Retry-After": String(limited.retryAfter) },
        );
    }

    const now = Math.floor(Date.now() / 1000);

    const result = await c.env.DB.prepare(
        `INSERT INTO messages
            (name, email, homepage, location, mood, body, ip_hash, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
        .bind(
            data.name,
            data.email === "" ? null : data.email,
            data.homepage === "" ? null : data.homepage,
            data.location === "" ? null : data.location,
            data.mood,
            data.body,
            ipHash,
            now,
        )
        .run();

    const entry = await c.env.DB.prepare(
        `SELECT ${PUBLIC_COLUMNS} FROM messages WHERE id = ?`,
    )
        .bind(result.meta.last_row_id)
        .first<PublicRow>();

    return c.json({ success: true, entry }, 201);
});

export default messages;
