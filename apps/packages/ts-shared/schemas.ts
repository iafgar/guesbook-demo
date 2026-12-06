import { z } from "zod";

//
// ESTADOS DE ÁNIMO
//

export const moodSchema = z.enum(["feliz", "nostalgico", "gracioso", "neutral"]);
export type Mood = z.infer<typeof moodSchema>;

export const moodLabels: Record<Mood, string> = {
  feliz: "😄 Feliz",
  nostalgico: "🥹 Nostálgic@",
  gracioso: "😂 Gracios@",
  neutral: "🙂 Neutral",
};

export const moodEmoji: Record<Mood, string> = {
  feliz: "😄",
  nostalgico: "🥹",
  gracioso: "😂",
  neutral: "🙂",
};

//
// MENSAJES PÚBLICOS
//

export const messageSchema = z.object({
  id: z.number(),
  name: z.string(),
  homepage: z.string().nullable(),
  location: z.string().nullable(),
  mood: moodSchema,
  body: z.string(),
  created_at: z.number(),
});
export type Message = z.infer<typeof messageSchema>;

// Un mensaje visto desde la zona del webmaster (incluye el email privado).
export const adminMessageSchema = messageSchema.extend({
  email: z.string().nullable(),
});
export type AdminMessage = z.infer<typeof adminMessageSchema>;

//
// ENTRADA DEL FORMULARIO
//

const blankable = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres.`)
    .optional()
    .default("");

export const messageInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Escribe tu nombre.")
      .max(60, "Máximo 60 caracteres."),
    email: blankable(120),
    homepage: blankable(200),
    location: blankable(60),
    mood: moodSchema.default("feliz"),
    body: z
      .string()
      .trim()
      .min(1, "Escribe un mensaje.")
      .max(1000, "Máximo 1000 caracteres."),
    // Honeypot: un humano nunca lo ve ni lo rellena.
    website: z.string().optional().default(""),
  })
  .superRefine((data, ctx) => {
    if (data.email !== "" && !z.string().email().safeParse(data.email).success) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Escribe un email válido o deja el campo vacío.",
      });
    }

    if (data.homepage !== "") {
      const parsed = z.string().url().safeParse(data.homepage);
      if (!parsed.success || !/^https?:\/\//i.test(data.homepage)) {
        ctx.addIssue({
          code: "custom",
          path: ["homepage"],
          message: "Escribe una URL que empiece por http:// o https://.",
        });
      }
    }
  });

export type MessageInput = z.infer<typeof messageInputSchema>;

// Estado plano del formulario. Todos los campos son strings porque así
// viven dentro de inputs controlados.
export type MessageFormValues = {
  name: string;
  email: string;
  homepage: string;
  location: string;
  mood: Mood;
  body: string;
  website: string;
};

export const emptyMessageForm: MessageFormValues = {
  name: "",
  email: "",
  homepage: "",
  location: "",
  mood: "feliz",
  body: "",
  website: "",
};

//
// LISTADOS
//

export const messageListSchema = z.object({
  messages: z.array(messageSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
});
export type MessageList = z.infer<typeof messageListSchema>;

export const adminMessageListSchema = z.object({
  messages: z.array(adminMessageSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
});
export type AdminMessageList = z.infer<typeof adminMessageListSchema>;

export const PAGE_SIZE = 6;
