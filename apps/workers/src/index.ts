import { Hono } from "hono";
import messages from "./routes/messages";
import admin from "./routes/admin";
import type { AppEnv } from "./env";

const app = new Hono<AppEnv>();

app.get("/api/v1/health", (c) =>
    c.json({
        success: true,
        app: "guesbook-demo",
        now: Math.floor(Date.now() / 1000),
    }),
);

app.route("/api/v1/messages", messages);
app.route("/api/v1/admin/messages", admin);

app.notFound((c) =>
    c.json({ success: false, message: "Ruta no encontrada." }, 404),
);

app.onError((error, c) => {
    console.error(error);
    return c.json(
        { success: false, message: "Error en el servidor." },
        500,
    );
});

export default app;
