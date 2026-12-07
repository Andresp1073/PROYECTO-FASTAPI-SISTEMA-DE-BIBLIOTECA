// src/catalogo/DetalleLibro.jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getLibro } from "../api/libros.js";
import { getCategorias } from "../api/categorias.js";
import { solicitarPrestamo } from "../api/solicitudes.js";
import Alerta from "../components/Alerta.jsx";
import Spinner from "../components/Spinner.jsx";
import PageHeader from "../components/PageHeader.jsx";

const API_BASE = "http://localhost:8000";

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

function resolveCoverUrl(coverUrl) {
  if (!coverUrl) return "";
  const s = String(coverUrl).trim();
  if (!s) return "";
  if (s.startsWith("http://") || s.startsWith("https://")) return s;

  if (s.startsWith("/")) return `${API_BASE}${s}`;
  return `${API_BASE}/${s}`;
}

export default function DetalleLibro() {
  const { id } = useParams();

  const [libro, setLibro] = useState(null);
  const [categorias, setCategorias] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [solicitando, setSolicitando] = useState(false);

  const catNombrePorId = useMemo(() => {
    const m = new Map();
    categorias.forEach((c) => m.set(String(c.id), c.nombre));
    return m;
  }, [categorias]);

  const cargar = useCallback(async () => {
    setError("");
    setCargando(true);

    try {
      const [libroData, catsData] = await Promise.all([getLibro(id), getCategorias()]);
      setCategorias(normalizarListado(catsData));
      setLibro(libroData);
    } catch (err) {
      setError(parseFastApiError(err));
      setLibro(null);
    } finally {
      setCargando(false);
    }
  }, [id]);

  const handleSolicitar = async () => {
    setError("");
    setOk("");
    setSolicitando(true);
    try {
      await solicitarPrestamo(libro.id);
      setOk("Solicitud enviada. Te notificaremos cuando sea aprobada.");
    } catch (err) {
      setError(parseFastApiError(err));
    } finally {
      setSolicitando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, [cargar]);

  const categoriaNombre = (() => {
    if (!libro) return "—";
    if (libro.categoria?.nombre) return libro.categoria.nombre;

    const cid = libro.categoria_id ?? libro.categoriaId ?? libro.categoria?.id ?? null;

    if (cid === null || cid === undefined) return "—";
    return catNombrePorId.get(String(cid)) || `ID ${cid}`;
  })();

  const estado = libro?.estado ?? "—";
  const badgeClass =
    estado === "DISPONIBLE"
      ? "text-bg-success"
      : estado === "PRESTADO"
      ? "text-bg-warning"
      : "text-bg-secondary";

  const coverSrc = resolveCoverUrl(libro?.cover_url);

  return (
    <div className="container page">
      <PageHeader
        icon="bi-book"
        title="Detalle del libro"
        subtitle={libro ? `ID ${libro.id}` : "Consulta la información del ejemplar."}
        backTo="/libros"
        actions={
          <button className="btn btn-outline-primary" onClick={cargar} disabled={cargando}>
            <i className="bi bi-arrow-clockwise me-2" />
            Recargar
          </button>
        }
      />

      <Alerta mensaje={error} />

      {cargando ? (
        <div className="surface">
          <Spinner texto="Cargando libro..." />
        </div>
      ) : !libro ? (
        <div className="surface empty-state">
          <i className="bi bi-book" />
          <h3>Libro no encontrado</h3>
          <p>No pudimos cargar este libro. Vuelve al catálogo e inténtalo de nuevo.</p>
          <Link to="/libros" className="btn btn-primary mt-3">
            <i className="bi bi-arrow-left me-2" />
            Volver al catálogo
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-12 col-md-4 col-lg-3">
            <div className="surface p-3">
              {coverSrc ? (
                <div className="book-cover" style={{ borderRadius: 12 }}>
                  <img src={coverSrc} alt={`Portada de ${libro.titulo}`} />
                </div>
              ) : (
                <div className="book-cover" style={{ borderRadius: 12 }}>
                  <div className="book-cover-placeholder">
                    <i className="bi bi-book" />
                  </div>
                </div>
              )}

              <div className="mt-3 text-center">
                <span className={`badge ${badgeClass} fs-6`}>{estado}</span>
              </div>

              {estado === "DISPONIBLE" && (
                <button className="btn btn-primary w-100 mt-3" onClick={handleSolicitar} disabled={solicitando}>
                  {solicitando ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-journal-plus me-2" />
                      Solicitar préstamo
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="col-12 col-md-8 col-lg-9">
            <div className="surface surface-pad h-100">
              <h2 className="mb-2" style={{ fontSize: "1.75rem" }}>
                {libro.titulo ?? "Sin título"}
              </h2>
              <p className="text-body-secondary mb-4">
                <i className="bi bi-person me-1" />
                {libro.autor ?? "Autor desconocido"}
              </p>

              <Alerta type="success" mensaje={ok} />

              <div className="row g-3 mb-4">
                <div className="col-6 col-lg-4">
                  <div className="chip w-100 justify-content-start">
                    <i className="bi bi-tag" />
                    {categoriaNombre}
                  </div>
                </div>
                <div className="col-6 col-lg-4">
                  <div className="chip w-100 justify-content-start">
                    <i className="bi bi-upc" />
                    {libro.isbn ?? "Sin ISBN"}
                  </div>
                </div>
                <div className="col-12 col-lg-4">
                  <div className="chip w-100 justify-content-start">
                    <i className="bi bi-hash" />
                    Libro #{libro.id}
                  </div>
                </div>
              </div>

              <h3 className="section-title mb-2">
                <i className="bi bi-file-text me-2" />
                Resumen
              </h3>
              <p className="text-body-secondary mb-0" style={{ lineHeight: 1.8 }}>
                {libro.resumen || "Este libro aún no tiene un resumen disponible."}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
