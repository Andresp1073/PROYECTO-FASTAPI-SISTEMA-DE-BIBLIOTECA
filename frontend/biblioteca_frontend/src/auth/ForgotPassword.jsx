// src/auth/ForgotPassword.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { requestResetPassword } from "../api/auth.js";
import Alerta from "../components/Alerta.jsx";
import AuthLayout from "../components/AuthLayout.jsx";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    setError("");
    setMensaje("");
    setCargando(true);

    try {
      await requestResetPassword({ email });
      setMensaje("Si el correo existe, recibirás un email para resetear tu contraseña.");
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        "Error al enviar solicitud";
      setError(msg);
    } finally {
      setCargando(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Recuperación de acceso"
      title="Recuperar contraseña"
      subtitle="Escribe tu correo y te enviaremos un enlace para restablecerla."
      points={[
        { icon: "bi-envelope-check", text: "Enlace seguro enviado a tu correo" },
        { icon: "bi-shield-lock", text: "Tu cuenta permanece protegida" },
        { icon: "bi-clock-history", text: "El enlace expira por seguridad" },
      ]}
      footer={<Link to="/login" className="fw-semibold">Volver a iniciar sesión</Link>}
    >
      <Alerta type="success" mensaje={mensaje} />
      <Alerta mensaje={error} />

      <form onSubmit={enviar}>
        <div className="mb-3">
          <label className="form-label" htmlFor="forgot-email">Correo electrónico</label>
          <div className="input-icon">
            <i className="bi bi-envelope" />
            <input
              id="forgot-email"
              className="form-control"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <button className="btn btn-primary w-100 btn-lg mt-2" disabled={cargando}>
          {cargando ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
              Enviando...
            </>
          ) : (
            <>
              Enviar enlace <i className="bi bi-send ms-1" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
