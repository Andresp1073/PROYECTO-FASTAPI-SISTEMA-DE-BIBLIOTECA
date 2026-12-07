// src/auth/Register.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { register as apiRegister } from "../api/auth.js";
import Alerta from "../components/Alerta.jsx";
import AuthLayout from "../components/AuthLayout.jsx";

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
    "No se pudo registrar."
  );
}

export default function Register() {
  const [nombre, setNombre] = useState("");
  const [documento, setDocumento] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verPassword, setVerPassword] = useState(false);

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");

    if (!nombre.trim() || !email.trim() || !password.trim()) {
      setError("Nombre, email y contraseña son obligatorios.");
      return;
    }

    setCargando(true);
    try {
      await apiRegister({ nombre, email, password, documento: documento.trim() || null });

      setOk("Registro exitoso. Revisa tu correo para verificar tu cuenta.");
      setNombre("");
      setDocumento("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(parseFastApiError(err));
    } finally {
      setCargando(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Crea tu cuenta"
      title="Regístrate"
      subtitle="Completa tus datos para acceder al catálogo y solicitar préstamos."
      points={[
        { icon: "bi-person-check", text: "Acceso con tu cuenta institucional" },
        { icon: "bi-journals", text: "Explora todo el catálogo académico" },
        { icon: "bi-calendar-check", text: "Gestiona préstamos y devoluciones" },
      ]}
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="fw-semibold">Inicia sesión</Link>
        </>
      }
    >
      <Alerta mensaje={error} />
      <Alerta type="success" mensaje={ok} />

      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="reg-nombre">Nombre completo</label>
          <div className="input-icon">
            <i className="bi bi-person" />
            <input
              id="reg-nombre"
              type="text"
              className="form-control"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Tu nombre"
              autoComplete="name"
            />
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="reg-documento">
            Documento de identidad <span className="text-body-secondary fw-normal">(opcional)</span>
          </label>
          <div className="input-icon">
            <i className="bi bi-person-vcard" />
            <input
              id="reg-documento"
              type="text"
              className="form-control"
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              placeholder="DNI, cédula, etc."
              autoComplete="off"
            />
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="reg-email">Correo electrónico</label>
          <div className="input-icon">
            <i className="bi bi-envelope" />
            <input
              id="reg-email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              autoComplete="email"
            />
          </div>
        </div>

        <div className="mb-2">
          <label className="form-label" htmlFor="reg-password">Contraseña</label>
          <div className="input-icon position-relative">
            <i className="bi bi-lock" />
            <input
              id="reg-password"
              type={verPassword ? "text" : "password"}
              className="form-control pe-5"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
            <button
              type="button"
              className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-1 border-0 text-body-secondary"
              onClick={() => setVerPassword((v) => !v)}
              aria-label={verPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              <i className={`bi ${verPassword ? "bi-eye-slash" : "bi-eye"}`} />
            </button>
          </div>
          <div className="form-text mt-2">
            <i className="bi bi-shield-check me-1" />
            Usa una contraseña segura de al menos 8 caracteres.
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-100 btn-lg mt-3" disabled={cargando}>
          {cargando ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
              Registrando...
            </>
          ) : (
            <>
              Crear cuenta <i className="bi bi-arrow-right ms-1" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
