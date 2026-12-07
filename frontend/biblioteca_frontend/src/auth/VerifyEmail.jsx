// src/auth/VerifyEmail.jsx
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { verifyEmail as apiVerifyEmail } from "../api/auth.js";
import Alerta from "../components/Alerta.jsx";
import AuthLayout from "../components/AuthLayout.jsx";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  useEffect(() => {
    const run = async () => {
      setError("");
      setOk("");

      if (!token) {
        setError("Falta el token en la URL.");
        setCargando(false);
        return;
      }

      try {
        await apiVerifyEmail({ token });
        setOk("Correo verificado correctamente. Ya puedes iniciar sesión.");
      } catch (err) {
        const msg =
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "No se pudo verificar el correo. El enlace puede estar vencido.";
        setError(String(msg));
      } finally {
        setCargando(false);
      }
    };

    run();
  }, [token]);

  return (
    <AuthLayout
      eyebrow="Verificación de correo"
      title="Verificar email"
      subtitle="Estamos validando tu enlace de confirmación."
      points={[
        { icon: "bi-envelope-check", text: "Confirmación de tu correo" },
        { icon: "bi-shield-check", text: "Cuenta verificada y protegida" },
        { icon: "bi-box-arrow-in-right", text: "Accede al catálogo al instante" },
      ]}
      footer={<Link to="/login" className="fw-semibold">Ir a iniciar sesión</Link>}
    >
      {cargando ? (
        <div className="text-center py-4">
          <div className="spinner-border" role="status" />
          <div className="mt-3 text-body-secondary">Verificando tu correo...</div>
        </div>
      ) : (
        <>
          <Alerta mensaje={error} />
          <Alerta type="success" mensaje={ok} />

          <div className="d-flex gap-2 flex-wrap mt-3">
            <Link to="/login" className="btn btn-primary flex-grow-1">
              <i className="bi bi-box-arrow-in-right me-2" />
              Ir a iniciar sesión
            </Link>
            <Link to="/" className="btn btn-outline-primary flex-grow-1">
              <i className="bi bi-house me-2" />
              Volver al inicio
            </Link>
          </div>
        </>
      )}
    </AuthLayout>
  );
}
