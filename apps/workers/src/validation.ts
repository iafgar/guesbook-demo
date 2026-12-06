import type { z } from "zod";

// Convierte los issues de Zod en un mapa campo → primer mensaje de error.
// El frontend lo usa para pintar el error debajo de cada input.
export function mapIssues(error: z.ZodError): Record<string, string> {
    const out: Record<string, string> = {};
    for (const issue of error.issues) {
        const key = issue.path.join(".") || "form";
        if (out[key] == null) {
            out[key] = issue.message;
        }
    }
    return out;
}
