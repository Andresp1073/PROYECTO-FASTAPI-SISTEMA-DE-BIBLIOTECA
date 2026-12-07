import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMisNotificaciones, marcarNotificacionLeida, marcarTodasLeidas } from "../api/solicitudes.js";
import Alerta from "../components/Alerta.jsx";
import Spinner from "../components/Spinner.jsx";
import PageHeader from "../components/PageHeader.jsx";

function parseFastApiError(err) {
  const data = err?.response?.data;
  if (Array.isArray(data?.detail)) {
    return data.detail.map((e) => `${e.msg}`).join(" | ");
  }
  return data?.detail || data?.message || "Ocurrió un error.";
}

function normalizarListado(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function fmtFecha(value) {
  if (!value) return "—";
  const s = String(value);
  if (s.includes("T")) return s.replace("T", " ").slice(0, 19);
  return s;
}

function getIconoTipo(tipo) {
  switch (tipo) {
    case "SOLICITUD_PRESTAMO":
      return { icon: "bi-journal-plus", tone: "info" };
    case "SOLICITUD_APROBADA":
      return { icon: "bi-check-circle", tone: "success" };
    case "SOLICITUD_RECHAZADA":
      return { icon: "bi-x-circle", tone: "danger" };
    case "PRESTAMO_VENCIDO":
      return { icon: "bi-exclamation-triangle", tone: "accent" };
    default:
      return { icon: "bi-bell", tone: "" };
  }
}

export default function MisNotificaciones() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = async () => {
    setError("");
    setCargando(true);
    try {
      const data = await getMisNotificaciones();
      setItems(normalizarListado(data));
    } catch (err) {
      setError(parseFastApiError(err));
    } finally {
      setCargando(false);
    }
  };

  const handleMarcarLeida = async (notificacionId) => {
    try {
      await marcarNotificacionLeida(notificacionId);
      cargar();
    } catch (err) {
      setError(parseFastApiError(err));
    }
  };

  const handleMarcarTodasLeidas = async () => {
    try {
      await marcarTodasLeidas();
      cargar();
    } catch (err) {
      setError(parseFastApiError(err));
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const noLeidas = items.filter((n) => !n.leida).length;

  return (
    <div className="container page">
      <PageHeader
        icon="bi-bell"
        title="Notificaciones"
        badge={noLeidas > 0 ? `${noLeidas} nuevas` : null}
        subtitle="Avisos sobre el estado de tus solicitudes y préstamos."
        actions={
          <>
            {noLeidas > 0 && (
              <button className="btn btn-outline-primary" onClick={handleMarcarTodasLeidas}>
                <i className="bi bi-check-all me-2" />
                Marcar todas como leídas
              </button>
            )}
            <button className="btn btn-outline-primary" onClick={cargar} disabled={cargando}>
              <i className="bi bi-arrow-clockwise me-2" />
              Recargar
            </button>
          </>
        }
      />

      <Alerta mensaje={error} />

      {cargando ? (
        <div className="surface">
          <Spinner texto="Cargando notificaciones..." />
        </div>
      ) : items.length === 0 ? (
        <div className="surface empty-state">
          <i className="bi bi-bell-slash" />
          <h3>Todo al día</h3>
          <p>No tienes notificaciones por el momento.</p>
        </div>
      ) : (
        <div className="surface">
          <div className="list-group list-group-flush">
            {items.map((n) => {
              const { icon, tone } = getIconoTipo(n.tipo);

              return (
                <div
                  key={n.id}
                  className={`list-group-item notification-item d-flex gap-3 ${!n.leida ? "is-unread" : ""}`}
                  role={!n.leida ? "button" : undefined}
                  onClick={() => !n.leida && handleMarcarLeida(n.id)}
                >
                  <div className={`stat-icon ${tone}`} style={{ width: 44, height: 44, fontSize: "1.2rem" }}>
                    <i className={`bi ${icon}`} />
                  </div>

                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <strong className="notification-title">{n.titulo}</strong>
                      <small className="text-body-secondary text-nowrap">{fmtFecha(n.created_at)}</small>
                    </div>
                    <div className="text-body-secondary small mt-1">{n.mensaje}</div>
                    {n.leida ? (
                      <div className="text-body-secondary small mt-2">
                        <i className="bi bi-check2 me-1" />Leída
                      </div>
                    ) : (
                      <div className="small mt-2 fw-semibold text-primary">
                        <i className="bi bi-dot" />Toca para marcar como leída
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-4">
        <button className="btn btn-outline-primary btn-sm" onClick={() => navigate("/prestamos")}>
          <i className="bi bi-journal-check me-2" />
          Ver mis préstamos
        </button>
      </div>
    </div>
  );
}
