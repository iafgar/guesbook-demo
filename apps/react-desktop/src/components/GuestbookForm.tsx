import { useState, type FormEvent } from "react";
import {
  emptyMessageForm,
  messageInputSchema,
  moodLabels,
  type Message,
  type MessageFormValues,
  type Mood,
} from "@shared/schemas";
import { ApiError, submitMessage } from "@/api";

type Props = {
  onCreated: (message: Message) => void;
};

type Notice = { kind: "ok" | "error"; text: string };

export default function GuestbookForm({ onCreated }: Props) {
  const [form, setForm] = useState<MessageFormValues>({
    ...emptyMessageForm,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [sending, setSending] = useState(false);

  function setField<K extends keyof MessageFormValues>(
    key: K,
    value: MessageFormValues[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    setErrors({});

    const parsed = messageInputSchema.safeParse(form);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (next[key] == null) next[key] = issue.message;
      }
      setErrors(next);
      setNotice({
        kind: "error",
        text: "Ups… revisa los campos marcados en rojo.",
      });
      return;
    }

    setSending(true);
    try {
      const created = await submitMessage(parsed.data);
      onCreated(created);
      setForm({ ...emptyMessageForm });
      setNotice({
        kind: "ok",
        text: "¡Gracias por firmar mi libro de visitas! Tu mensaje ya aparece en la lista.",
      });
    } catch (cause: unknown) {
      if (cause instanceof ApiError) {
        if (cause.errors != null) setErrors(cause.errors);
        setNotice({ kind: "error", text: cause.message });
      } else {
        setNotice({
          kind: "error",
          text: "No se pudo enviar el mensaje. Inténtalo otra vez.",
        });
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="guest-form" onSubmit={handleSubmit} noValidate>
      {notice != null && (
        <p
          className={`notice ${notice.kind === "ok" ? "" : "error"}`}
          role={notice.kind === "error" ? "alert" : "status"}
        >
          {notice.text}
        </p>
      )}

      <fieldset>
        <legend>Datos del visitante</legend>

        <div className="form-row">
          <label htmlFor="name">Tu nombre *</label>
          <div>
            <input
              id="name"
              name="name"
              type="text"
              maxLength={60}
              autoComplete="name"
              value={form.name}
              onChange={(event) => setField("name", event.target.value)}
              aria-invalid={errors.name != null}
              aria-describedby={errors.name != null ? "name-error" : undefined}
            />
            {errors.name != null && (
              <p className="field-error" id="name-error">
                {errors.name}
              </p>
            )}
          </div>
        </div>

        <div className="form-row">
          <label htmlFor="email">Tu email (privado)</label>
          <div>
            <input
              id="email"
              name="email"
              type="email"
              maxLength={120}
              autoComplete="email"
              value={form.email}
              onChange={(event) => setField("email", event.target.value)}
              aria-invalid={errors.email != null}
              aria-describedby={
                errors.email != null ? "email-error" : "email-hint"
              }
            />
            {errors.email != null ? (
              <p className="field-error" id="email-error">
                {errors.email}
              </p>
            ) : (
              <p className="field-hint" id="email-hint">
                No se muestra en la página. Solo lo ve el webmaster.
              </p>
            )}
          </div>
        </div>

        <div className="form-row">
          <label htmlFor="homepage">Tu sitio web</label>
          <div>
            <input
              id="homepage"
              name="homepage"
              type="url"
              maxLength={200}
              placeholder="http://mi-pagina.tripod.com"
              value={form.homepage}
              onChange={(event) => setField("homepage", event.target.value)}
              aria-invalid={errors.homepage != null}
              aria-describedby={
                errors.homepage != null ? "homepage-error" : undefined
              }
            />
            {errors.homepage != null && (
              <p className="field-error" id="homepage-error">
                {errors.homepage}
              </p>
            )}
          </div>
        </div>

        <div className="form-row">
          <label htmlFor="location">Tu ubicación</label>
          <div>
            <input
              id="location"
              name="location"
              type="text"
              maxLength={60}
              placeholder="Ciudad, país, o el cibercafé de la esquina"
              value={form.location}
              onChange={(event) => setField("location", event.target.value)}
              aria-invalid={errors.location != null}
              aria-describedby={
                errors.location != null ? "location-error" : undefined
              }
            />
            {errors.location != null && (
              <p className="field-error" id="location-error">
                {errors.location}
              </p>
            )}
          </div>
        </div>

        <div className="form-row">
          <label htmlFor="mood">Estado de ánimo</label>
          <div>
            <select
              id="mood"
              name="mood"
              value={form.mood}
              onChange={(event) =>
                setField("mood", event.target.value as Mood)
              }
            >
              {Object.entries(moodLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <label htmlFor="body">Tu mensaje *</label>
          <div>
            <textarea
              id="body"
              name="body"
              maxLength={1000}
              rows={6}
              placeholder="Escribe aquí tus saludos, quejas sobre Internet Explorer o recomendaciones de MIDIs…"
              value={form.body}
              onChange={(event) => setField("body", event.target.value)}
              aria-invalid={errors.body != null}
              aria-describedby={errors.body != null ? "body-error" : undefined}
            />
            {errors.body != null && (
              <p className="field-error" id="body-error">
                {errors.body}
              </p>
            )}
            <p className="field-hint char-count">
              {form.body.length} / 1000 caracteres
            </p>
          </div>
        </div>

        {errors.form != null && (
          <p className="field-error" role="alert">
            {errors.form}
          </p>
        )}

        {/* Honeypot: invisible para personas, irresistible para bots. */}
        <div className="hp-field" aria-hidden="true">
          <label htmlFor="website">No rellenar este campo</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(event) => setField("website", event.target.value)}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="retro-button big"
            disabled={sending}
          >
            {sending ? "Enviando…" : "✍ Firmar el libro"}
          </button>
          <span className="field-hint">
            Los campos con * son obligatorios.
          </span>
        </div>
      </fieldset>
    </form>
  );
}
