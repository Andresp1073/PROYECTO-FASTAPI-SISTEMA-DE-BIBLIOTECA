// src/catalogo/Categorias.jsx - Solo lectura para usuarios normales
import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { getCategorias } from "../api/categorias.js";
import { getLibros } from "../api/libros.js";
import Spinner from "../components/Spinner.jsx";
import Alerta from "../components/Alerta.jsx";
import PageHeader from "../components/PageHeader.jsx";

function normalizarListado(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

const ICONOS = [
  "bi-book",
  "bi-journals",
  "bi-bookmark",
  "bi-collection",
  "bi-mortarboard",
  "bi-globe",
];

function colorIndice(id) {
  const n = Number(id) || 0;
  return ICONOS[n % ICONOS.length];
}

function resolvePortada(url) {
  if (!url) return "";
  const s = String(url).trim();
  if (!s) return "";
  if (s.startsWith("http")) return s;
  return `http://localhost:8000${s.startsWith("/") ? s : `/${s}`}`;
}

export default function Categorias() {
  const [categorias, setCategorias] = useState([]);
  const [libros, setLibros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [cargandoLibros, setCargandoLibros] = useState(false);
  const [error, setError] = useState("");

  const [filtro, setFiltro] = useState("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState(null);

  const cargar = async () => {
    setCargando(true);
    setError("");
    try {
      const data = await getCategorias();
      setCategorias(normalizarListado(data));
    } catch (err) {
      const data = err?.response?.data;
      if (Array.isArray(data?.detail)) {
        setError(data.detail.map((e) => `${e.msg}`).join(" | "));
      } else {
        setError(data?.detail || data?.message || "Error al cargar categorías");
      }
    } finally {
      setCargando(false);
    }
  };

  const cargarLibrosPorCategoria = async (categoriaId, categoriaNombre) => {
    setCargandoLibros(true);
    setCategoriaSeleccionada({ id: categoriaId, nombre: categoriaNombre });
    setLibros([]);
    try {
      const data = await getLibros({ categoria_id: categoriaId });
      setLibros(normalizarListado(data));
    } catch {
      setError("Error al cargar libros de la categoría");
    } finally {
      setCargandoLibros(false);
    }
  };

  const volverCategorias = () => {
    setCategoriaSeleccionada(null);
    setLibros([]);
  };

  useEffect(() => {
    cargar();
  }, []);

  const categoriasFiltradas = useMemo(() => {
    const term = filtro.trim().toLowerCase();
    if (!term) return categorias;
    return categorias.filter(
      (c) =>
        c.nombre?.toLowerCase().includes(term) ||
        c.descripcion?.toLowerCase().includes(term)
    );
  }, [categorias, filtro]);

  const sorted = [...categoriasFiltradas].sort((a, b) =>
    String(a.nombre).localeCompare(String(b.nombre))
  );

  if (categoriaSeleccionada) {
    return (
      <div className="container page">
        <PageHeader
          icon="bi-book"
          title={categoriaSeleccionada.nombre}
          subtitle="Libros disponibles en esta categoría."
          onBack={volverCategorias}
          actions={
            <button className="btn btn-outline-primary" onClick={volverCategorias}>
              <i className="bi bi-arrow-left me-2" />
              Volver a categorías
            </button>
          }
        />

        <Alerta mensaje={error} />

        {cargandoLibros ? (
          <div className="surface">
            <Spinner texto="Cargando libros..." />
          </div>
        ) : libros.length === 0 ? (
          <div className="surface empty-state">
            <i className="bi bi-journal-x" />
            <h3>Sin libros</h3>
            <p>Esta categoría aún no tiene libros registrados.</p>
          </div>
        ) : (
          <div className="row g-3">
            {libros.map((libro) => {
              const portada = resolvePortada(libro.cover_url);
              return (
                <div key={libro.id} className="col-6 col-md-4 col-lg-3 col-xxl-2">
                  <div className="book-card">
                    <div className="book-cover">
                      {portada ? (
                        <img
                          src={portada}
                          alt={libro.titulo}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="book-cover-placeholder">
                          <i className="bi bi-book" />
                        </div>
                      )}
                    </div>
                    <div className="book-body">
                      <div className="book-title">{libro.titulo}</div>
                      <div className="book-author">{libro.autor ?? "—"}</div>
                      <div className="book-footer">
                        <Link to={`/libros/${libro.id}`} className="btn btn-sm btn-primary w-100">
                          Ver detalles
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

  return (
    <div className="container page">
      <PageHeader
        icon="bi-tags"
        title="Categorías"
        subtitle="Explora la colección agrupada por temática."
        actions={
          <button className="btn btn-outline-primary" onClick={cargar} disabled={cargando}>
            <i className="bi bi-arrow-clockwise me-2" />
            Recargar
          </button>
        }
      />

      <div className="filter-card mb-4">
        <div className="input-icon">
          <i className="bi bi-search" />
          <input
            type="text"
            className="form-control"
            placeholder="Buscar categorías..."
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          />
        </div>
      </div>

      <Alerta mensaje={error} />

      {cargando ? (
        <div className="surface">
          <Spinner texto="Cargando categorías..." />
        </div>
      ) : sorted.length === 0 ? (
        <div className="surface empty-state">
          <i className="bi bi-tags" />
          <h3>{filtro ? "Sin coincidencias" : "Sin categorías"}</h3>
          <p>{filtro ? "Prueba con otro término de búsqueda." : "Aún no hay categorías registradas."}</p>
        </div>
      ) : (
        <div className="row g-3">
          {sorted.map((c) => (
            <div key={c.id} className="col-12 col-sm-6 col-lg-4">
              <button
                type="button"
                className="feature-card w-100 text-start border-0"
                onClick={() => cargarLibrosPorCategoria(c.id, c.nombre)}
              >
                <div className="d-flex align-items-center justify-content-between">
                  <div className="feature-icon mb-0">
                    <i className={`bi ${colorIndice(c.id)}`} />
                  </div>
                  <i className="bi bi-arrow-up-right text-body-secondary" />
                </div>
                <h3 className="mt-3">{c.nombre}</h3>
                <p>{c.descripcion || "Explora los libros de esta categoría."}</p>
                <span className="chip mt-3">
                  <i className="bi bi-arrow-right" />
                  Ver libros
                </span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
