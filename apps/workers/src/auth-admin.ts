import type { Context } from "hono";
import type { AppEnv } from "./env";

export type AdminAuth = "ok" | "missing" | "invalid";

async function sha256(value: string): Promise<Uint8Array> {
    const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(value),
    );
    return new Uint8Array(digest);
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) {
        diff |= a[i] ^ b[i];
    }
    return diff === 0;
}

// Compara el token del header con ADMIN_TOKEN sin filtrar información por
// tiempo de respuesta. Si el secreto no está configurado, el panel queda
// deshabilitado en lugar de aceptar cualquier token.
export async function checkAdmin(c: Context<AppEnv>): Promise<AdminAuth> {
    const expected = c.env.ADMIN_TOKEN?.trim();
    if (expected == null || expected === "") return "missing";

    const header = c.req.header("Authorization") ?? "";
    const provided = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
    if (provided === "") return "invalid";

    const [a, b] = await Promise.all([sha256(provided), sha256(expected)]);
    return constantTimeEqual(a, b) ? "ok" : "invalid";
}
