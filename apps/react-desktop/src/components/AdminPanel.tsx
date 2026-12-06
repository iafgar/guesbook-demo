import { useEffect, useState, type FormEvent } from "react";
import { PAGE_SIZE, moodEmoji, type AdminMessage } from "@shared/schemas";
import {
  ApiError,
  deleteAdminMessage,
  fetchAdminMessages,
} from "@/api";

const TOKEN_KEY = "guesbook-admin-token";

function formatDate(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminPanel() {
  const [token, setToken] = useState(
    () => sessionStorage.getItem(TOKEN_KEY) ?? "",
  );
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    if (token === "") return;

    let alive = true;
    setLoading(true);
    setError(null);

    fetchAdminMessages(token, PAGE_SIZE, offset)
      .then((data) => {
        if (!alive) return;
        setMessages(data.messages);
        setTotal(data.total);
        setAuthError(null);
      })
      .catch((cause: unknown) => {
        if (!alive) return;
        if (
          cause instanceof ApiError &&
          (cause.status === 401 || cause.status === 503)
        ) {
          sessionStorage.removeItem(TOKEN_KEY);
          setAuthError(cause.message);
          setToken("");
        } else {
          setError(
            cause instanceof Error
              ? cause.message
              : "No se pudieron cargar los mensajes.",
          );
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [token, offset, reloadKey]);

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = draft.trim();
    if (value === "") return;
    sessionStorage.setItem(TOKEN_KEY, value);
    setAuthError(null);
    setOffset(0);
    setToken(value);
    setDraft("");
  }

  function handleLogout() {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken("");
    setMessages([]);
    setTotal(0);
    setOffset(0);
    setError(null);
    setAuthError(null);
  }

  async function handleDelete(message: AdminMessage) {
    const confirmed = window.confirm(
      `¿Borrar para siempre el mensaje de "${message.name}"?`,
    );
    if (!confirmed) return;

    setBusyId(message.id);
    setError(null);
    try {
      await deleteAdminMessage(token, message.id);
      if (messages.length === 1 && offset >= PAGE_SIZE) {
        setOffset(offset - PAGE_SIZE);
      } else {
        setReloadKey((value) => value + 1);
      }
    } catch (cause: unknown) {
      if (cause instanceof ApiError && cause.status === 401) {
        sessionStorage.removeItem(TOKEN_KEY);
        setAuthError(cause.message);
        setToken("");
      } else {
        setError(
          cause instanceof Error
            ? cause.message
            : "No se pudo borrar el mensaje.",
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  if (token === "") {
    return (
      <div className="admin-login">
        {authError != null && (
          <p className="notice error" role="alert">
            {authError}
          </p>
        )}

        <p className="admin-intro">
          Esta zona es solo para el webmaster. Escribe el token de
          administrador para leer los emails y borrar mensajes.
        </p>

        <form onSubmit={handleLogin}>
          <div className="form-row">
            <label htmlFor="admin-token">Token</label>
            <div>
              <input
                id="admin-token"
                type="password"
                autoComplete="current-password"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
              <p className="field-hint">
                En local es el valor de <code>ADMIN_TOKEN</code> en{" "}
                <code>.dev.vars</code>.
              </p>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="retro-button"
              disabled={draft.trim() === ""}
            >
              Entrar
            </button>
            <a className="admin-back" href="/">
              « Volver al libro
            </a>
          </div>
        </form>
      </div>
    );
  }

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.floor(offset / PAGE_SIZE) + 1;

  return (
    <div className="admin-panel">
      <div className="panel-toolbar">
        <span>
          {total} mensaje{total === 1 ? "" : "s"} · página {page} de{" "}
          {pageCount}
        </span>
        <span className="admin-toolbar-actions">
          <button
            type="button"
            className="retro-button small"
            onClick={handleLogout}
          >
            Cerrar sesión
          </button>
          <a className="admin-back" href="/">
            « Volver al libro
          </a>
        </span>
      </div>

      {error != null && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="loading">
          Cargando mensajes<span className="blink">…</span>
        </p>
      ) : messages.length === 0 ? (
        <p className="empty-state">No hay mensajes en esta página.</p>
      ) : (
        <div className="table-scroll">
          <table className="guest-table admin-table">
            <thead>
              <tr>
                <th scope="col">Visitante</th>
                <th scope="col">Mensaje</th>
                <th scope="col">Fecha</th>
                <th scope="col">Acción</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((message) => (
                <tr key={message.id}>
                  <td data-label="Visitante">
                    <div className="entry-name">
                      <span className="mood" aria-hidden="true">
                        {moodEmoji[message.mood]}
                      </span>{" "}
                      {message.name}
                    </div>
                    {message.email != null && (
                      <div className="entry-meta">
                        <a href={`mailto:${message.email}`}>
                          {message.email}
                        </a>
                      </div>
                    )}
                    {message.homepage != null && (
                      <div className="entry-meta admin-homepage">
                        {message.homepage}
                      </div>
                    )}
                    {message.location != null && (
                      <div className="entry-meta">📍 {message.location}</div>
                    )}
                  </td>
                  <td data-label="Mensaje" className="entry-body">
                    {message.body}
                  </td>
                  <td data-label="Fecha" className="entry-meta">
                    {formatDate(message.created_at)}
                  </td>
                  <td data-label="Acción">
                    <button
                      type="button"
                      className="retro-button small danger"
                      disabled={busyId === message.id}
                      onClick={() => void handleDelete(message)}
                    >
                      {busyId === message.id ? "Borrando…" : "Borrar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pager">
        <button
          type="button"
          className="retro-button"
          disabled={offset === 0 || loading}
          onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
        >
          « Más recientes
        </button>

        <span className="pager-status">[ {page} / {pageCount} ]</span>

        <button
          type="button"
          className="retro-button"
          disabled={offset + PAGE_SIZE >= total || loading}
          onClick={() => setOffset(offset + PAGE_SIZE)}
        >
          Más antiguos »
        </button>
      </div>
    </div>
  );
}
