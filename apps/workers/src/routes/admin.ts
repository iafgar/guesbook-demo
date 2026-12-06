import { Hono } from "hono";
import { z } from "zod";
import { mapIssues } from "../validation";
import { checkAdmin } from "../auth-admin";
import type { AppEnv } from "../env";
import type { Mood } from "../shared";

const admin = new Hono<AppEnv>();

const listQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(100).default(15),
    offset: z.coerce.number().int().min(0).default(0),
});

type AdminRow = {
    id: number;
    name: string;
    email: string | null;
    homepage: string | null;
    location: string | null;
    mood: Mood;
    body: string;
    created_at: number;
};

// Todas las rutas de administración exigen Bearer ADMIN_TOKEN.
admin.use("*", async (c, next) => {
    const auth = await checkAdmin(c);

    if (auth === "missing") {
        return c.json(
            {
                success: false,
                message:
                    "Panel deshabilitado: configura ADMIN_TOKEN en el Worker.",
            },
            503,
        );
    }

    if (auth === "invalid") {
        return c.json(
            { success: false, message: "Token de administrador inválido." },
            401,
        );
    }

    await next();
});

// GET /api/v1/admin/messages
admin.get("/", async (c) => {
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
            `SELECT id, name, email, homepage, location, mood, body, created_at
             FROM messages
             ORDER BY created_at DESC, id DESC
             LIMIT ? OFFSET ?`,
        )
            .bind(limit, offset)
            .all<AdminRow>(),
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

// DELETE /api/v1/admin/messages/:id
admin.delete("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    if (!Number.isInteger(id) || id <= 0) {
        return c.json(
            { success: false, message: "ID de mensaje inválido." },
            400,
        );
    }

    const result = await c.env.DB.prepare("DELETE FROM messages WHERE id = ?")
        .bind(id)
        .run();

    if ((result.meta.changes ?? 0) === 0) {
        return c.json(
            { success: false, message: "Ese mensaje ya no existe." },
            404,
        );
    }

    return c.json({ success: true });
});

export default admin;
