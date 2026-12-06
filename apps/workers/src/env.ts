// Bindings del Worker (D1 + variables de wrangler.jsonc/.dev.vars).
export type Env = {
    DB: D1Database;
    // Token del panel de administración. En local vive en .dev.vars;
    // en producción se define con `wrangler secret put ADMIN_TOKEN`.
    ADMIN_TOKEN?: string;
    // Ventana mínima entre firmas de la misma IP. "0" la desactiva.
    RATE_LIMIT_SECONDS?: string;
    // Máximo de firmas por IP en 24 h. "0" lo desactiva.
    RATE_LIMIT_PER_DAY?: string;
    // Sal para hashear la IP antes de guardarla.
    IP_HASH_SALT?: string;
};

export type AppEnv = {
    Bindings: Env;
};
