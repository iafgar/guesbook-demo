import { moodEmoji, type Message } from "@shared/schemas";

type Props = {
  messages: Message[];
  loading: boolean;
};

function isNew(createdAt: number): boolean {
  const now = Date.now() / 1000;
  return now - createdAt < 7 * 86_400;
}

function formatDate(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleString("es-MX", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function displayHomepage(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

export default function MessageTable({ messages, loading }: Props) {
  if (loading) {
    return (
      <p className="loading">
        Cargando mensajes<span className="blink">…</span>
      </p>
    );
  }

  if (messages.length === 0) {
    return (
      <p className="empty-state">
        Todavía no hay mensajes. ¡Sé la primera persona en firmar!
      </p>
    );
  }

  return (
    <div className="table-scroll">
      <table className="guest-table">
        <thead>
          <tr>
            <th scope="col">Visitante</th>
            <th scope="col">Mensaje</th>
          </tr>
        </thead>
        <tbody>
          {messages.map((message) => (
            <tr key={message.id}>
              <td data-label="Visitante" className="guest-cell">
                <div className="entry-name">
                  <span className="mood" aria-hidden="true">
                    {moodEmoji[message.mood]}
                  </span>{" "}
                  {message.name}
                  {isNew(message.created_at) && (
                    <span className="new-badge">¡NUEVO!</span>
                  )}
                </div>

                {message.homepage != null && (
                  <div className="entry-meta">
                    <span aria-hidden="true">🏠 </span>
                    <a
                      href={message.homepage}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {displayHomepage(message.homepage)}
                    </a>
                  </div>
                )}

                {message.location != null && (
                  <div className="entry-meta">
                    <span aria-hidden="true">📍 </span>
                    {message.location}
                  </div>
                )}

                <div className="entry-meta">
                  <span aria-hidden="true">🕰 </span>
                  {formatDate(message.created_at)}
                </div>
              </td>

              <td data-label="Mensaje" className="entry-body">
                {message.body}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
