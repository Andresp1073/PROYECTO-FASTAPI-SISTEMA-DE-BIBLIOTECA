// src/admin/AdminUsuarios.jsx
import { useEffect, useMemo, useState } from "react";

import { getUsers, updateUser, resetUserPassword } from "../api/users.js";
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
    "Ocurrió un error."
  );
}

function normalizarListado(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

export default function AdminUsuarios() {
  const [cargando, setCargando] = useState(true);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const [q, setQ] = useState("");

  const [edit, setEdit] = useState(null); // { id, nombre, email, rol, is_active, is_email_verified }
  const [resetTarget, setResetTarget] = useState(null); // user object
  const [newPass, setNewPass] = useState("");

  const cargar = async () => {
    setCargando(true);
    setError("");
    setOk("");
    try {
      const data = await getUsers();
      setItems(normalizarListado(data));
    } catch (err) {
      setError(parseFastApiError(err));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const filtrados = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return items;

    return items.filter((u) => {
      const nombre = String(u.nombre ?? u.name ?? "").toLowerCase();
      const email = String(u.email ?? "").toLowerCase();
      const rol = String(u.rol ?? u.role ?? "").toLowerCase();
      return nombre.includes(term) || email.includes(term) || rol.includes(term);
    });
  }, [items, q]);

  const abrirEditar = (u) => {
    setError("");
    setOk("");
    setEdit({
      id: u.id,
      nombre: u.nombre ?? u.name ?? "",
      email: u.email ?? "",
      documento: u.documento ?? "",
      rol: u.rol ?? u.role ?? "USUARIO",
      is_active: Boolean(u.is_active ?? u.active ?? true),
      is_email_verified: Boolean(u.is_email_verified ?? u.email_verified ?? false),
    });
  };

  const cerrarEditar = () => setEdit(null);

  const guardarEdicion = async () => {
    setError("");
    setOk("");

    try {
      const payload = {
        nombre: String(edit.nombre).trim(),
        email: String(edit.email).trim(),
        documento: String(edit.documento).trim() || null,
        rol: edit.rol,
        is_active: Boolean(edit.is_active),
        is_email_verified: Boolean(edit.is_email_verified),
      };

      if (!payload.nombre) return setError("El nombre es obligatorio.");
      if (!payload.email) return setError("El email es obligatorio.");

      await updateUser(edit.id, payload);

      setOk("Usuario actualizado ✅");
      cerrarEditar();
      cargar();
    } catch (err) {
      setError(parseFastApiError(err));
    }
  };

  const abrirReset = (u) => {
    setError("");
    setOk("");
    setResetTarget(u);
    setNewPass("");
  };

  const cerrarReset = () => {
    setResetTarget(null);
    setNewPass("");
  };

  const doReset = async () => {
    setError("");
    setOk("");

    if (!newPass.trim()) {
      setError("La nueva contraseña es obligatoria.");
      return;
    }

    try {
      // Backend puede esperar { new_password } o { password }.
      // Enviar ambos para maximizar compatibilidad.
      await resetUserPassword(resetTarget.id, {
        new_password: newPass.trim(),
        password: newPass.trim(),
      });

      setOk("Contraseña reseteada ✅");
      cerrarReset();
    } catch (err) {
      setError(parseFastApiError(err));
    }
  };

  return (
    <div className="container page">
      <PageHeader
        icon="bi-people"
        title="Usuarios"
        subtitle="Administra cuentas, roles y accesos del sistema."
        backTo="/admin"
        actions={
          <>
            <div className="input-icon" style={{ minWidth: 260 }}>
              <i className="bi bi-search" />
              <input
                className="form-control"
                placeholder="Buscar por nombre, email o rol..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <button className="btn btn-outline-primary" onClick={cargar} disabled={cargando}>
              <i className="bi bi-arrow-clockwise me-2" />
              Recargar
            </button>
          </>
        }
      />

      <Alerta mensaje={error} />
      <Alerta type="success" mensaje={ok} />

      <div className="table-card">
        {cargando ? (
          <Spinner texto="Cargando..." />
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
<thead>
                <tr>
                  <th style={{ width: 90 }}>ID</th>
                  <th>Nombre</th>
                  <th>Documento</th>
                  <th>Email</th>
                  <th style={{ width: 120 }}>Rol</th>
                  <th style={{ width: 100 }}>Activo</th>
                  <th style={{ width: 160 }}>Email verificado</th>
                  <th style={{ width: 110 }} className="text-end"></th>
                </tr>
              </thead>

<tbody>
                {filtrados.map((u) => {
                  const nombre = u.nombre ?? u.name ?? "—";
                  const documento = u.documento ?? "—";
                  const rol = u.rol ?? u.role ?? "—";
                  const activo = Boolean(u.is_active ?? u.active ?? false);
                  const verificado = Boolean(u.is_email_verified ?? u.email_verified ?? false);

                  return (
                    <tr key={u.id}>
                      <td className="text-secondary">{u.id}</td>
                      <td className="fw-semibold">{nombre}</td>
                      <td className="text-secondary">{documento}</td>
                      <td className="text-secondary">{u.email ?? "—"}</td>
                      <td>
                        <span className={`badge ${rol === "ADMIN" ? "text-bg-danger" : "text-bg-secondary"}`}>
                          {rol}
                        </span>
                      </td>
                      <td>
                        {activo ? (
                          <span className="badge text-bg-success">Sí</span>
                        ) : (
                          <span className="badge text-bg-secondary">No</span>
                        )}
                      </td>
                      <td>
                        {verificado ? (
                          <span className="badge text-bg-success">Sí</span>
                        ) : (
                          <span className="badge text-bg-secondary">No</span>
                        )}
                      </td>

                      <td className="text-end">
                        <div className="d-flex gap-2 justify-content-end flex-nowrap">
                          <button
                            className="btn btn-sm btn-outline-info btn-icon"
                            onClick={() => abrirEditar(u)}
                            title="Editar usuario"
                            aria-label="Editar usuario"
                          >
                            <i className="bi bi-pencil" />
                          </button>
                          <button
                            className="btn btn-sm btn-outline-warning btn-icon"
                            onClick={() => abrirReset(u)}
                            title="Restablecer contraseña"
                            aria-label="Restablecer contraseña"
                          >
                            <i className="bi bi-key" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

{filtrados.length === 0 && (
                  <tr>
                    <td colSpan="8" className="text-center text-secondary py-4">
                      Sin usuarios
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Editar */}
      {edit && (
        <div className="modal d-block" style={{zIndex: 1056}} tabIndex="-1" role="dialog">
          <div className="modal-backdrop show" style={{zIndex: 1055}} onClick={cerrarEditar} />
          <div className="modal-dialog modal-dialog-centered modal-lg" style={{zIndex: 1057}}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Editar usuario #{edit.id}</h5>
                <button type="button" className="btn-close" onClick={cerrarEditar} />
              </div>

<div className="modal-body">
                <div className="row g-2">
                  <div className="col-12 col-md-6">
                    <label className="form-label">Nombre</label>
                    <input
                      className="form-control"
                      value={edit.nombre}
                      onChange={(e) => setEdit((p) => ({ ...p, nombre: e.target.value }))}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Documento (DNI)</label>
                    <input
                      className="form-control"
                      value={edit.documento}
                      onChange={(e) => setEdit((p) => ({ ...p, documento: e.target.value }))}
                      placeholder="Número de documento"
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Email</label>
                    <input
                      className="form-control"
                      value={edit.email}
                      onChange={(e) => setEdit((p) => ({ ...p, email: e.target.value }))}
                    />
                  </div>

                  <div className="col-12 col-md-3">
                    <label className="form-label">Rol</label>
                    <select
                      className="form-select"
                      value={edit.rol === "ADMIN" ? "ADMIN" : "USUARIO"}
                      onChange={(e) => setEdit((p) => ({ ...p, rol: e.target.value }))}
                    >
                      <option value="USUARIO">USUARIO</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-3">
                    <label className="form-label">Activo</label>
                    <select
                      className="form-select"
                      value={edit.is_active ? "1" : "0"}
                      onChange={(e) => setEdit((p) => ({ ...p, is_active: e.target.value === "1" }))}
                    >
                      <option value="1">Sí</option>
                      <option value="0">No</option>
                    </select>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label">Email verificado</label>
                    <select
                      className="form-select"
                      value={edit.is_email_verified ? "1" : "0"}
                      onChange={(e) => setEdit((p) => ({ ...p, is_email_verified: e.target.value === "1" }))}
                    >
                      <option value="1">Sí</option>
                      <option value="0">No</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={cerrarEditar}>
                  Cancelar
                </button>
                <button className="btn btn-primary" onClick={guardarEdicion}>
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Reset Password */}
      {resetTarget && (
        <div className="modal d-block" style={{zIndex: 1056}} tabIndex="-1" role="dialog">
          <div className="modal-backdrop show" style={{zIndex: 1055}} onClick={cerrarReset} />
          <div className="modal-dialog modal-dialog-centered" style={{zIndex: 1057}}>
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Restablecer contraseña — Usuario #{resetTarget.id}
                </h5>
                <button type="button" className="btn-close" onClick={cerrarReset} />
              </div>

              <div className="modal-body">
                <div className="text-secondary small mb-2">
                  Email: <span className="fw-semibold text-body">{resetTarget.email ?? "—"}</span>
                </div>

                <label className="form-label">Nueva contraseña</label>
                <input
                  type="password"
                  className="form-control"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Escribe una contraseña segura"
                />
              </div>

              <div className="modal-footer">
                <button className="btn btn-outline-secondary" onClick={cerrarReset}>
                  Cancelar
                </button>
                <button className="btn btn-primary" onClick={doReset}>
                  Restablecer
                </button>
              </div>
            </div>
          </div>
          <div className="modal-backdrop show" onClick={cerrarReset} />
        </div>
      )}
    </div>
  );
}