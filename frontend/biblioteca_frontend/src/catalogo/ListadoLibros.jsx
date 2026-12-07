// src/catalogo/ListadoLibros.jsx
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Spinner from "../components/Spinner.jsx";
import Alerta from "../components/Alerta.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { getLibros } from "../api/libros.js";
import { getCategorias } from "../api/categorias.js";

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

  return (
    data?.detail ||
    data?.message ||
    `Error ${err?.response?.status || ""}`.trim() ||
    "Ocurrió un error."
  );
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
  if (s.startsWith("/")) return `http://localhost:8000${s}`;
  return s;
}

function LibroCover({ coverUrl, titulo }) {
  const [fallo, setFallo] = useState(false);
  const src = resolveCoverUrl(coverUrl);

  if (!src || fallo) {
    return (
      <div className="book-cover">
        <div className="book-cover-placeholder" aria-label="Sin portada" title="Sin portada">
          <i className="bi bi-book" />
        </div>
      </div>
    );
  }

  return (
    <div className="book-cover">
      <img
        src={src}
        alt={`Portada de ${titulo || "libro"}`}
        onError={() => setFallo(true)}
      />
    </div>
  );
}

export default function ListadoLibros() {
  const [libros, setLibros] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [q, setQ] = useState("");
  const [categoriaId, setCategoriaId] = useState("");

  const cargar = async (busqueda = "", categoria = "") => {
    setError("");
    setCargando(true);
    try {
      const [l, c] = await Promise.all([
        getLibros({ q: busqueda || undefined, categoria_id: categoria || undefined }),
        getCategorias(),
      ]);
      setLibros(normalizarListado(l));
      setCategorias(normalizarListado(c));
    } catch (err) {
      setError(parseFastApiError(err));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      cargar(q, categoriaId);
    }, 300);
    return () => clearTimeout(timeout);
  }, [q, categoriaId]);

  const filtrados = libros;

  return (
    <div className="container page">
      <PageHeader
        icon="bi-book"
        title="Catálogo de libros"
        subtitle="Busca por título o autor y filtra por categoría."
        actions={
          <button className="btn btn-outline-primary" onClick={() => cargar(q, categoriaId)} disabled={cargando}>
            <i className="bi bi-arrow-clockwise me-2" />
            Recargar
          </button>
        }
      />

      <div className="filter-card mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="buscar-libro">Buscar</label>
            <div className="input-icon">
              <i className="bi bi-search" />
              <input
                id="buscar-libro"
                className="form-control"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Título o autor..."
              />
            </div>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label" htmlFor="filtro-categoria">
              Categoría <span className="text-body-secondary fw-normal">({categorias.length})</span>
            </label>
            <select
              id="filtro-categoria"
              className="form-select"
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
            >
              <option value="">Todas las categorías</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-2">
            <div className="chip w-100 justify-content-center">
              <i className="bi bi-collection" />
              {filtrados.length} libro(s)
            </div>
          </div>
        </div>
      </div>

      <Alerta mensaje={error} />

      {cargando ? (
        <div className="surface">
          <Spinner texto="Cargando libros..." />
        </div>
      ) : filtrados.length === 0 ? (
        <div className="surface empty-state">
          <i className="bi bi-search" />
          <h3>Sin resultados</h3>
          <p>No encontramos libros con esos filtros. Prueba con otra búsqueda o categoría.</p>
        </div>
      ) : (
        <div className="row g-3">
          {filtrados.map((b) => {
            const titulo = b.titulo ?? b.title ?? "Sin título";

            return (
              <div key={b.id} className="col-6 col-md-4 col-lg-3 col-xxl-2">
                <div className="book-card">
                  <LibroCover coverUrl={b.cover_url} titulo={titulo} />

                  <div className="book-body">
                    <div className="book-title">{titulo}</div>
                    <div className="book-author">
                      <i className="bi bi-person me-1" />
                      {b.autor ?? b.author ?? "—"}
                    </div>

                    <div className="book-footer">
                      <Link to={`/libros/${b.id}`} className="btn btn-sm btn-primary w-100">
                        Ver detalles
                        <i className="bi bi-arrow-right ms-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
