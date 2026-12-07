// src/auth/ResetPassword.jsx
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword as apiResetPassword } from "../api/auth.js";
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
    "No se pudo restablecer la contraseña."
  );
}

export default function ResetPassword() {
  const [params] = useSearchParams();
  const tokenFromUrl = params.get("token") || "";

  const [token, setToken] = useState(tokenFromUrl);
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  useEffect(() => {
    setToken(tokenFromUrl);
  }, [tokenFromUrl]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");

    if (!token.trim()) {
      setError("Falta el token. Abre el enlace que llegó al correo.");
      return;
    }

    if (!newPassword.trim()) {
      setError("La nueva contraseña es obligatoria.");
      return;
    }

    if (newPassword !== confirm) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    try {
      await apiResetPassword({ token, new_password: newPassword });
      setOk("Contraseña actualizada correctamente. Ya puedes iniciar sesión.");
      setNewPassword("");
      setConfirm("");
    } catch (err) {
      setError(parseFastApiError(err));
    } finally {
      setCargando(false);
    }
  };

  return (
    <AuthLayout
      eyebrow="Nueva contraseña"
      title="Restablecer contraseña"
      subtitle="Define una nueva contraseña para tu cuenta."
      points={[
        { icon: "bi-key", text: "Elige una contraseña robusta y única" },
        { icon: "bi-shield-check", text: "Tu acceso queda nuevamente seguro" },
        { icon: "bi-box-arrow-in-right", text: "Inicia sesión al finalizar" },
      ]}
      footer={<Link to="/login" className="fw-semibold">Ir a iniciar sesión</Link>}
    >
      <Alerta mensaje={error} />
      <Alerta type="success" mensaje={ok} />

      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="reset-token">Token</label>
          <div className="input-icon">
            <i className="bi bi-key" />
            <input
              id="reset-token"
              type="text"
              className="form-control"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Token del correo"
            />
          </div>
          <div className="form-text mt-2">Normalmente viene en la URL: <code>?token=...</code></div>
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="reset-pass">Nueva contraseña</label>
          <div className="input-icon">
            <i className="bi bi-lock" />
            <input
              id="reset-pass"
              type="password"
              className="form-control"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label" htmlFor="reset-confirm">Confirmar contraseña</label>
          <div className="input-icon">
            <i className="bi bi-lock-fill" />
            <input
              id="reset-confirm"
              type="password"
              className="form-control"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-100 btn-lg mt-2" disabled={cargando}>
          {cargando ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
              Guardando...
            </>
          ) : (
            <>
              Restablecer contraseña <i className="bi bi-check2 ms-1" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
