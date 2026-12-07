// src/prestamo/MisPrestamos.jsx
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getMisPrestamos } from "../api/prestamos.js";
import Alerta from "../components/Alerta.jsx";
import Spinner from "../components/Spinner.jsx";
import PageHeader from "../components/PageHeader.jsx";

function parseFastApiError(err) {
  const data = err?.response?.data;
  if (Array.isArray(data?.detail)) {
    return data.detail
      .map((e) => {
        const loc = Array.isArray(e.loc) ? e.loc.join(".") : "body";
        return `${loc}: ${e.msg}`;
      })
      .join(" | ");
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

function estaDevuelto(p) {
  return Boolean(
    p.devuelto_en ?? p.fecha_devolucion ?? p.devuelto_at ?? p.estado === "DEVUELTO"
  );
}

function tituloLibro(p) {
  return (
    p.libro?.titulo ??
    p.libro?.title ??
    p.libro_titulo ??
    p.titulo_libro ??
    `Libro #${p.libro_id ?? "-"}`
  );
}

export default function MisPrestamos() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("ACTIVOS");
  const [pagina, setPagina] = useState(1);

  const POR_PAGINA = 5;

  const cargar = async () => {
    setError("");
    setCargando(true);
    try {
      const data = await getMisPrestamos();
      setItems(normalizarListado(data));
      setPagina(1);
    } catch (err) {
      setError(parseFastApiError(err));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const activos = useMemo(() => items.filter((p) => !estaDevuelto(p)), [items]);
  const historial = useMemo(() => items.filter((p) => estaDevuelto(p)), [items]);

  const totalPaginas = Math.max(1, Math.ceil(historial.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * POR_PAGINA;
  const visibles =
    tab === "ACTIVOS" ? activos : historial.slice(inicio, inicio + POR_PAGINA);

  return (
    <div className="container page">
      <PageHeader
        icon="bi-journal-check"
        title="Mis préstamos"
        subtitle="Consulta tus libros prestados y revisa tu historial de devoluciones."
        actions={
          <>
            <button className="btn btn-outline-primary" onClick={cargar} disabled={cargando}>
              <i className="bi bi-arrow-clockwise me-2" />
              Recargar
            </button>
            <Link to="/libros" className="btn btn-primary">
              <i className="bi bi-book me-2" />
              Ver libros
            </Link>
          </>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-icon"><i className="bi bi-journal-bookmark" /></div>
            <div>
              <div className="stat-label">Préstamos</div>
              <div className="stat-value">{items.length}</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-icon success"><i className="bi bi-check2-circle" /></div>
            <div>
              <div className="stat-label">Activos</div>
              <div className="stat-value">{activos.length}</div>
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card">
            <div className="stat-icon"><i className="bi bi-clock-history" /></div>
            <div>
              <div className="stat-label">Devueltos</div>
              <div className="stat-value">{historial.length}</div>
            </div>
          </div>
        </div>
      </div>

      <Alerta mensaje={error} />

      <div className="d-flex gap-2 mb-3 flex-wrap">
        <button
          type="button"
          className={`btn btn-sm ${tab === "ACTIVOS" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => {
            setTab("ACTIVOS");
            setPagina(1);
          }}
        >
          <i className="bi bi-journal-arrow-up me-1" />
          Prestados ({activos.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === "HISTORIAL" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => {
            setTab("HISTORIAL");
            setPagina(1);
          }}
        >
          <i className="bi bi-clock-history me-1" />
          Historial ({historial.length})
        </button>
      </div>

      {cargando ? (
        <div className="surface">
          <Spinner texto="Cargando préstamos..." />
        </div>
      ) : visibles.length === 0 ? (
        <div className="surface empty-state">
          <i className={tab === "ACTIVOS" ? "bi bi-journal-x" : "bi bi-clock-history"} />
          <h3>{tab === "ACTIVOS" ? "Sin préstamos activos" : "Sin historial"}</h3>
          <p>
            {tab === "ACTIVOS"
              ? "No tienes libros prestados actualmente. Explora el catálogo para solicitar uno."
              : "Aún no tienes devoluciones registradas."}
          </p>
          {tab === "ACTIVOS" && (
            <Link to="/libros" className="btn btn-primary mt-3">
              <i className="bi bi-book me-2" />
              Explorar catálogo
            </Link>
          )}
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>ID</th>
                  <th>Libro prestado</th>
                  <th style={{ width: 180 }}>Fecha préstamo</th>
                  {tab === "HISTORIAL" && <th style={{ width: 180 }}>Fecha devolución</th>}
                  <th style={{ width: 120 }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((p) => {
                  const devuelto = fmtFecha(p.devuelto_en ?? p.fecha_devolucion ?? p.devuelto_at);
                  const prestado = fmtFecha(p.prestado_en ?? p.created_at ?? p.fecha_prestamo);

                  return (
                    <tr key={p.id}>
                      <td className="text-body-secondary">#{p.id}</td>
                      <td className="fw-semibold">{tituloLibro(p)}</td>
                      <td className="text-body-secondary">{prestado}</td>
                      {tab === "HISTORIAL" && (
                        <td className="text-body-secondary">{devuelto}</td>
                      )}
                      <td>
                        {tab === "HISTORIAL" ? (
                          <span className="badge text-bg-secondary">Devuelto</span>
                        ) : (
                          <span className="badge text-bg-success">Activo</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {tab === "HISTORIAL" && historial.length > POR_PAGINA && (
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-3 border-top">
              <span className="small text-body-secondary">
                Mostrando {inicio + 1}–{Math.min(inicio + POR_PAGINA, historial.length)} de{" "}
                {historial.length} devoluciones
              </span>

              <nav>
                <ul className="pagination pagination-sm mb-0">
                  <li className={`page-item ${paginaActual === 1 ? "disabled" : ""}`}>
                    <button
                      type="button"
                      className="page-link"
                      onClick={() => setPagina(paginaActual - 1)}
                      disabled={paginaActual === 1}
                    >
                      <i className="bi bi-chevron-left" />
                    </button>
                  </li>

                  {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
                    <li key={n} className={`page-item ${n === paginaActual ? "active" : ""}`}>
                      <button
                        type="button"
                        className="page-link"
                        onClick={() => setPagina(n)}
                      >
                        {n}
                      </button>
                    </li>
                  ))}

                  <li className={`page-item ${paginaActual === totalPaginas ? "disabled" : ""}`}>
                    <button
                      type="button"
                      className="page-link"
                      onClick={() => setPagina(paginaActual + 1)}
                      disabled={paginaActual === totalPaginas}
                    >
                      <i className="bi bi-chevron-right" />
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
