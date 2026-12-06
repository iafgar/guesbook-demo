import { useCallback, useEffect, useState } from "react";
import { PAGE_SIZE, type Message } from "@shared/schemas";
import { fetchMessages } from "@/api";
import RetroHeader from "@/components/RetroHeader";
import VisitCounter from "@/components/VisitCounter";
import GuestbookForm from "@/components/GuestbookForm";
import MessageTable from "@/components/MessageTable";
import AdminPanel from "@/components/AdminPanel";
import RetroFooter from "@/components/RetroFooter";

const cleanPath = window.location.pathname.replace(/\/+$/, "");
const isAdmin = cleanPath === "/admin";

export default function App() {
  return isAdmin ? <AdminPage /> : <GuestbookPage />;
}

function GuestbookPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    setLoading(true);

    fetchMessages(PAGE_SIZE, offset)
      .then((data) => {
        if (!alive) return;
        setMessages(data.messages);
        setTotal(data.total);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!alive) return;
        setError(
          cause instanceof Error
            ? cause.message
            : "No se pudieron cargar los mensajes.",
        );
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [offset, reloadKey]);

  const handleCreated = useCallback(() => {
    setOffset(0);
    setReloadKey((value) => value + 1);
  }, []);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const from = total === 0 ? 0 : offset + 1;
  const to = Math.min(offset + PAGE_SIZE, total);

  return (
    <div className="page">
      <RetroHeader />
      <VisitCounter total={total} />

      <main>
        <section className="panel">
          <h2 className="panel-title">✍ Firma mi libro de visitas</h2>
          <GuestbookForm onCreated={handleCreated} />
        </section>

        <section className="panel">
          <h2 className="panel-title">💬 Mensajes de mis visitantes</h2>

          <div className="panel-toolbar">
            <span>
              {total} mensaje{total === 1 ? "" : "s"} en total
            </span>
            <span>
              Página {page} de {pageCount}
            </span>
          </div>

          {error != null && (
            <p className="notice error" role="alert">
              {error}
            </p>
          )}

          <MessageTable messages={messages} loading={loading} />

          <div className="pager">
            <button
              type="button"
              className="retro-button"
              disabled={offset === 0 || loading}
              onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
            >
              « Más recientes
            </button>

            <span className="pager-status">
              [ {from}–{to} de {total} ]
            </span>

            <button
              type="button"
              className="retro-button"
              disabled={offset + PAGE_SIZE >= total || loading}
              onClick={() => setOffset(offset + PAGE_SIZE)}
            >
              Más antiguos »
            </button>
          </div>
        </section>
      </main>

      <RetroFooter />
    </div>
  );
}

function AdminPage() {
  return (
    <div className="page">
      <RetroHeader admin />
      <main>
        <section className="panel">
          <h2 className="panel-title">🔐 Zona del Webmaster</h2>
          <AdminPanel />
        </section>
      </main>
      <RetroFooter />
    </div>
  );
}
