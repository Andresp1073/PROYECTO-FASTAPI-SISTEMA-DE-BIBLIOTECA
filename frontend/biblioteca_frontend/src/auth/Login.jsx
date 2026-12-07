// src/auth/Login.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Alerta from "../components/Alerta.jsx";
import AuthLayout from "../components/AuthLayout.jsx";

export default function Login() {
  const navigate = useNavigate();
  const { login, parseFastApiError } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verPassword, setVerPassword] = useState(false);

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      await login({ email, password });
      navigate("/", { replace: true });
    } catch (err) {
      const msg =
        typeof err?.message === "string" && err.message && err.message !== "Error"
          ? err.message
          : parseFastApiError(err);
      setError(msg);
    } finally {
      setCargando(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Bienvenido de nuevo"
      title="Inicia sesión"
      subtitle="Accede con tu correo institucional para continuar."
      footer={
        <>
          ¿Aún no tienes cuenta?{" "}
          <Link to="/register" className="fw-semibold">Crear cuenta</Link>
        </>
      }
    >
      <Alerta mensaje={error} />

      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="login-email">Correo electrónico</label>
          <div className="input-icon">
            <i className="bi bi-envelope" />
            <input
              id="login-email"
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="mb-2">
          <div className="d-flex justify-content-between align-items-center">
            <label className="form-label mb-0" htmlFor="login-password">Contraseña</label>
            <Link to="/forgot-password" className="small fw-semibold">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <div className="input-icon mt-2 position-relative">
            <i className="bi bi-lock" />
            <input
              id="login-password"
              type={verPassword ? "text" : "password"}
              className="form-control pe-5"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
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
        </div>

        <button className="btn btn-primary w-100 btn-lg mt-4" disabled={cargando}>
          {cargando ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
              Ingresando...
            </>
          ) : (
            <>
              Entrar <i className="bi bi-arrow-right ms-1" />
            </>
          )}
        </button>
      </form>

      <div className="auth-divider">o</div>

      <Link to="/" className="btn btn-outline-primary w-100">
        <i className="bi bi-house me-2" />
        Volver al inicio
      </Link>
    </AuthLayout>
  );
}
