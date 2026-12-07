// src/admin/AdminPrestamos.jsx
import { useEffect, useMemo, useState } from "react";

import { getPrestamos, devolverPrestamo, crearPrestamoAdmin, buscarUsuarios, getLibrosDisponibles } from "../api/prestamos.js";
import Alerta from "../components/Alerta.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Spinner from "../components/Spinner.jsx";

function parseFastApiError(err) {
  const data = err?.response?.data;
  if (Array.isArray(data?.detail)) {
    return data.detail
      .map((e) => `${Array.isArray(e.loc) ? e.loc.join(".") : "body"}: ${e.msg}`)
      .join(" | ");
  }
  return (
    data?.detail ||
    data?.message ||
    `Error ${err?.response?.status || ""}`.trim() ||
    "Error inesperado"
  );
}

function normalizarListado(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function fmt(value) {
  if (!value) return "—";
  const s = String(value);
  return s.includes("T") ? s.replace("T", " ").slice(0, 19) : s;
}

export default function AdminPrestamos() {
  const [cargando, setCargando] = useState(true);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  // Modal para nuevo préstamo
  const [showNuevo, setShowNuevo] = useState(false);
  const [busquedaUsuario, setBusquedaUsuario] = useState("");
  const [usuariosEncontrados, setUsuariosEncontrados] = useState([]);
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [busquedaLibro, setBusquedaLibro] = useState("");
  const [librosDisponibles, setLibrosDisponibles] = useState([]);
  const [libroSeleccionado, setLibroSeleccionado] = useState(null);
  const [creandoPrestamo, setCreandoPrestamo] = useState(false);

  // ✅ Por defecto: Prestados
  const [tab, setTab] = useState("ACTIVO"); // ACTIVO | DEVUELTO | TODOS
  const [pagina, setPagina] = useState(1);

  const POR_PAGINA = 8;

  // filtros query (opcionales)
  const [documento, setDocumento] = useState("");
  const [libroId, setLibroId] = useState("");

  const params = useMemo(() => {
    const p = {};
    if (tab !== "TODOS") p.estado = tab; // backend: estado en query
    if (documento.trim()) p.documento = documento.trim();
    if (libroId.trim()) p.libro_id = Number(libroId);
    return p;
  }, [tab, documento, libroId]);

  const cargar = async () => {
    setCargando(true);
    setError("");
    try {
      const data = await getPrestamos(params);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const aplicarFiltros = (e) => {
    e?.preventDefault?.();
    cargar();
  };

  const limpiarFiltros = () => {
    setDocumento("");
    setLibroId("");
    // no cambiamos tab
    setTimeout(() => cargar(), 0);
  };

  const devolver = async (prestamoId) => {
    setError("");
    setOk("");
    try {
      await devolverPrestamo(prestamoId);
      setOk("Préstamo devuelto ✅");
      cargar();
    } catch (err) {
      setError(parseFastApiError(err));
      cargar();
    }
  };

  // Buscar usuarios por documento
  const buscarUsuariosFn = async () => {
    if (!busquedaUsuario.trim()) return;
    try {
      const res = await buscarUsuarios({ documento: busquedaUsuario.trim() });
      setUsuariosEncontrados(res);
    } catch (err) {
      console.error(err);
    }
  };

  // Buscar libros disponibles
  const buscarLibrosFn = async () => {
    try {
      const params = busquedaLibro.trim() ? { q: busquedaLibro.trim() } : {};
      console.log("Buscando libros con params:", params);
      const res = await getLibrosDisponibles(params);
      console.log("Libros obtenidos:", res);
      setLibrosDisponibles(res);
    } catch (err) {
      console.error(err);
    }
  };

  // Crear préstamo
  const crearNuevoPrestamo = async () => {
    console.log("Usuario seleccionado:", usuarioSeleccionado);
    console.log("Libro seleccionado:", libroSeleccionado);
    if (!usuarioSeleccionado || !libroSeleccionado) {
      setError("Selecciona un usuario y un libro");
      return;
    }
    console.log("Creando préstamo:", { user_id: usuarioSeleccionado.id, libro_id: libroSeleccionado.id });
    setError("");
    setCreandoPrestamo(true);
    try {
      const result = await crearPrestamoAdmin({
        user_id: usuarioSeleccionado.id,
        libro_id: libroSeleccionado.id
      });
      console.log("Préstamo creado:", result);
      setOk("Préstamo creado ✅");
      setShowNuevo(false);
      resetNuevoPrestamo();
      cargar();
    } catch (err) {
      console.error("Error creando préstamo:", err);
      setError(parseFastApiError(err));
    } finally {
      setCreandoPrestamo(false);
    }
  };

  const resetNuevoPrestamo = () => {
    setBusquedaUsuario("");
    setUsuariosEncontrados([]);
    setUsuarioSeleccionado(null);
    setBusquedaLibro("");
    setLibrosDisponibles([]);
    setLibroSeleccionado(null);
  };

  const abrirNuevo = () => {
    resetNuevoPrestamo();
    setShowNuevo(true);
    buscarLibrosFn();
  };

  const totalPaginas = Math.max(1, Math.ceil(items.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * POR_PAGINA;
  const visibles = items.slice(inicio, inicio + POR_PAGINA);

  return (
    <div className="container page">
      <PageHeader
        icon="bi-clipboard-check"
        title="Préstamos"
        subtitle="Registra, filtra y cierra préstamos de libros."
        backTo="/admin"
        actions={
          <>
            <button className="btn btn-outline-primary" onClick={cargar} disabled={cargando}>
              <i className="bi bi-arrow-clockwise me-2" />
              Recargar
            </button>
            <button className="btn btn-primary" onClick={abrirNuevo}>
              <i className="bi bi-plus-circle me-2" />
              Nuevo préstamo
            </button>
          </>
        }
      />

      <Alerta mensaje={error} />
      <Alerta type="success" mensaje={ok} />

      <div className="d-flex gap-2 mb-3 flex-wrap">
        <button
          className={`btn btn-sm ${tab === "ACTIVO" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => { setTab("ACTIVO"); setPagina(1); }}
        >
          <i className="bi bi-journal-arrow-up me-1" />
          Prestados
        </button>

        <button
          className={`btn btn-sm ${tab === "DEVUELTO" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => { setTab("DEVUELTO"); setPagina(1); }}
        >
          <i className="bi bi-check2-circle me-1" />
          Devueltos
        </button>

        <button
          className={`btn btn-sm ${tab === "TODOS" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => { setTab("TODOS"); setPagina(1); }}
        >
          <i className="bi bi-list-ul me-1" />
          Todos
        </button>
      </div>

      <form onSubmit={aplicarFiltros} className="filter-card mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-3">
            <label className="form-label">Documento del usuario</label>
            <div className="input-icon">
              <i className="bi bi-person-vcard" />
              <input
                className="form-control"
                value={documento}
                onChange={(e) => setDocumento(e.target.value)}
                placeholder="Buscar por número de documento"
                inputMode="numeric"
              />
            </div>
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label">ID del libro (opcional)</label>
            <input
              className="form-control"
              value={libroId}
              onChange={(e) => setLibroId(e.target.value)}
              placeholder="Ej: 10"
              inputMode="numeric"
            />
          </div>

          <div className="col-12 col-md-6 d-flex gap-2">
            <button className="btn btn-primary" type="submit" disabled={cargando}>
              <i className="bi bi-funnel me-2" />
              Aplicar
            </button>
            <button className="btn btn-outline-secondary" type="button" onClick={limpiarFiltros} disabled={cargando}>
              <i className="bi bi-x-circle me-2" />
              Limpiar
            </button>
          </div>
        </div>
      </form>

      <div className="table-card">
        {cargando ? (
          <Spinner texto="Cargando préstamos..." />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th style={{ width: 90 }}>ID</th>
                  <th>Usuario</th>
                  <th>Libro</th>
                  <th style={{ width: 190 }}>Prestado</th>
                  <th style={{ width: 190 }}>Devuelto</th>
                  <th style={{ width: 140 }}>Estado</th>
                  <th style={{ width: 150 }} className="text-end"></th>
                </tr>
              </thead>

              <tbody>
                {visibles.map((p) => {
                  const estadoRaw = String(p.estado ?? "").toUpperCase();
                  const estaDevuelto =
                    estadoRaw === "DEVUELTO" ||
                    Boolean(p.devuelto_en || p.fecha_devolucion || p.devuelto_at);

                  const estado = estadoRaw || (estaDevuelto ? "DEVUELTO" : "ACTIVO");
                  const estadoLabel = estado === "ACTIVO" ? "PRESTADO" : estado;

                  const usuarioLabel =
                    p.usuario?.email ||
                    p.user?.email ||
                    p.usuario?.nombre ||
                    p.user?.nombre ||
                    p.user_email ||
                    `ID ${p.user_id ?? p.usuario_id ?? "—"}`;

                  const libroLabel =
                    p.libro?.titulo ||
                    p.book?.titulo ||
                    p.libro_titulo ||
                    p.titulo_libro ||
                    `ID ${p.libro_id ?? "—"}`;

                  const prestado = fmt(p.prestado_en ?? p.created_at ?? p.fecha_prestamo);
                  const devuelto = fmt(p.devuelto_en ?? p.fecha_devolucion ?? p.devuelto_at);

                  return (
                    <tr key={p.id}>
                      <td className="text-secondary">{p.id}</td>
                      <td>
                        <div className="fw-semibold">{usuarioLabel}</div>
                        <div className="small text-secondary">
                          Documento: {p.user_documento ?? "—"} | User ID:{" "}
                          {p.user_id ?? p.usuario?.id ?? "—"}
                        </div>
                      </td>
                      <td>
                        <div className="fw-semibold">{libroLabel}</div>
                        <div className="small text-secondary">
                          Libro ID: {p.libro_id ?? p.libro?.id ?? "—"} | User ID:{" "}
                          {p.user_id ?? p.usuario?.id ?? "—"}
                        </div>
                      </td>
                      <td className="text-secondary">{prestado}</td>
                      <td className="text-secondary">{devuelto}</td>
                      <td>
                        <span className={`badge ${estado === "DEVUELTO" ? "text-bg-secondary" : "text-bg-warning"}`}>
                          {estadoLabel}
                        </span>
                      </td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-warning"
                          onClick={() => devolver(p.id)}
                          disabled={estado === "DEVUELTO"}
                        >
                          <i className="bi bi-box-arrow-in-left me-2" />
                          Devolver
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {visibles.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center text-secondary py-4">
                      Sin registros
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {!cargando && items.length > POR_PAGINA && (
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-3 border-top">
            <span className="small text-body-secondary">
              Mostrando {inicio + 1}–{Math.min(inicio + POR_PAGINA, items.length)} de{" "}
              {items.length} préstamos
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

      {/* Modal Nuevo Préstamo */}
      {showNuevo && (
        <div className="modal d-block" style={{zIndex: 1056}} tabIndex="-1">
          <div className="modal-backdrop show" style={{zIndex: 1055}} onClick={() => setShowNuevo(false)} />
          <div className="modal-dialog modal-dialog-centered modal-lg" style={{zIndex: 1057}}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-plus-circle me-2" />
                  Nuevo préstamo presencial
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowNuevo(false)} />
              </div>

              <div className="modal-body">
                <Alerta mensaje={error} />

                {/* Buscar Usuario */}
                <div className="mb-4">
                  <h6 className="border-bottom pb-2 mb-3">
                    <i className="bi bi-person me-2" />
                    1. Buscar Usuario (por documento)
                  </h6>
                  
                  {!usuarioSeleccionado ? (
                    <div>
                      <div className="d-flex gap-2 mb-2">
                        <input
                          className="form-control"
                          placeholder="Ingrese número de documento"
                          value={busquedaUsuario}
                          onChange={(e) => setBusquedaUsuario(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && buscarUsuariosFn()}
                        />
                        <button className="btn btn-outline-primary" onClick={buscarUsuariosFn}>
                          <i className="bi bi-search" />
                        </button>
                      </div>

                      {usuariosEncontrados.length > 0 && (
                        <div className="list-group" style={{maxHeight: 150, overflowY: "auto"}}>
                          {usuariosEncontrados.map((u) => (
                            <button
                              key={u.id}
                              className="list-group-item list-group-item-action"
                              onClick={() => {
                                setUsuarioSeleccionado(u);
                                setUsuariosEncontrados([]);
                              }}
                            >
                              <div className="fw-semibold">{u.nombre}</div>
                              <div className="small text-secondary">
                                {u.email} {u.documento && `| Doc: ${u.documento}`}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-body-tertiary border rounded p-3 d-flex justify-content-between align-items-center">
                      <div>
                        <div className="fw-semibold">{usuarioSeleccionado.nombre}</div>
                        <div className="small text-body-secondary">
                          {usuarioSeleccionado.email}
                          {usuarioSeleccionado.documento && ` | Documento: ${usuarioSeleccionado.documento}`}
                        </div>
                      </div>
                      <button className="btn btn-sm btn-outline-secondary" onClick={() => setUsuarioSeleccionado(null)}>
                        <i className="bi bi-x-lg" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Buscar Libro */}
                <div>
                  <h6 className="border-bottom pb-2 mb-3">
                    <i className="bi bi-book me-2" />
                    2. Seleccionar Libro Disponible
                  </h6>

                  <div className="d-flex gap-2 mb-2">
                    <input
                      className="form-control"
                      placeholder="Buscar por título o autor"
                      value={busquedaLibro}
                      onChange={(e) => setBusquedaLibro(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && buscarLibrosFn()}
                    />
                    <button className="btn btn-outline-primary" onClick={buscarLibrosFn}>
                      <i className="bi bi-search" />
                    </button>
                  </div>

                  <div style={{maxHeight: 200, overflowY: "auto"}}>
                    {librosDisponibles.length === 0 ? (
                      <div className="text-secondary text-center py-3">
                        {busquedaLibro ? "No se encontraron libros" : "Cargando libros disponibles..."}
                      </div>
                    ) : (
                      <div className="table-responsive" style={{maxHeight: 180}}>
                        <table className="table table-sm table-hover align-middle">
                          <thead>
                            <tr>
                              <th>Título</th>
                              <th>Autor</th>
                              <th>Categoría</th>
                              <th></th>
                            </tr>
                          </thead>
                          <tbody>
                            {librosDisponibles.map((libro) => (
                              <tr key={libro.id} className={libroSeleccionado?.id === libro.id ? "table-active" : ""}>
                                <td>{libro.titulo}</td>
                                <td>{libro.autor}</td>
                                <td>{libro.categoria?.nombre || "—"}</td>
                                <td>
                                  <button
                                    className={`btn btn-sm ${libroSeleccionado?.id === libro.id ? "btn-success" : "btn-outline-primary"}`}
                                    onClick={() => setLibroSeleccionado(libro)}
                                  >
                                    {libroSeleccionado?.id === libro.id ? "Seleccionado" : "Seleccionar"}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={() => setShowNuevo(false)}>
                  Cancelar
                </button>
                <button
                  className="btn btn-primary"
                  onClick={crearNuevoPrestamo}
                  disabled={!usuarioSeleccionado || !libroSeleccionado || creandoPrestamo}
                >
                  {creandoPrestamo ? "Creando..." : "Crear Préstamo"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}