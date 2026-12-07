// src/layout/Navegacion.jsx
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useState, useEffect, useCallback } from "react";
import { getNotificacionesNoLeidas, getSolicitudesPendientes } from "../api/solicitudes.js";
import { useTheme } from "../context/ThemeContext.jsx";

const enlacesUsuario = [
  { to: "/categorias", icon: "bi-tags", label: "Categorías" },
  { to: "/libros", icon: "bi-book", label: "Libros" },
  { to: "/prestamos", icon: "bi-journal-check", label: "Mis Préstamos" },
  { to: "/notificaciones", icon: "bi-bell", label: "Notificaciones", badge: "notif" },
];

const enlacesAdmin = [
  { to: "/admin", icon: "bi-speedometer2", label: "Panel", end: true },
  { to: "/admin/categorias", icon: "bi-tags", label: "Categorías" },
  { to: "/admin/libros", icon: "bi-book", label: "Libros" },
  { to: "/admin/prestamos", icon: "bi-clipboard-check", label: "Préstamos" },
  { to: "/admin/solicitudes", icon: "bi-envelope-check", label: "Solicitudes", badge: "solicitudes" },
  { to: "/admin/usuarios", icon: "bi-people", label: "Usuarios" },
  { to: "/admin/carga-masiva", icon: "bi-upload", label: "Carga Masiva" },
];

export default function Navegacion() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [notifCount, setNotifCount] = useState(0);
  const [solicitudesCount, setSolicitudesCount] = useState(0);

  const fetchCounts = useCallback(() => {
    if (!isAuthenticated) return;

    if (user?.rol === "ADMIN") {
      getSolicitudesPendientes()
        .then((res) => setSolicitudesCount(res.length || 0))
        .catch(() => {});
    } else {
      getNotificacionesNoLeidas()
        .then((res) => setNotifCount(res.count || 0))
        .catch(() => {});
    }
  }, [isAuthenticated, user?.rol]);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts, location.pathname]);

  useEffect(() => {
    const interval = setInterval(fetchCounts, 30000);
    return () => clearInterval(interval);
  }, [fetchCounts]);

  if (!isAuthenticated) return null;

  const esAdmin = user?.rol === "ADMIN";
  const enlaces = esAdmin ? enlacesAdmin : enlacesUsuario;
  const nombre = user?.nombre ?? user?.email ?? "Usuario";
  const inicial = String(nombre).trim().charAt(0).toUpperCase() || "U";
  const rolLabel = esAdmin ? "Administrador" : "Usuario";

  const contarBadge = (tipo) => {
    if (tipo === "notif") return notifCount;
    if (tipo === "solicitudes") return solicitudesCount;
    return 0;
  };

  const salir = async () => {
    await logout();
    navigate("/login", { replace: true, state: { from: "/" } });
  };

  return (
    <nav className="app-navbar navbar navbar-expand-lg">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <span className="brand-mark">
            <i className="bi bi-journal-bookmark-fill" />
          </span>
          <span className="brand-word">
            Biblioteca
            <small>Académica</small>
          </span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navMain"
          aria-controls="navMain"
          aria-expanded="false"
          aria-label="Abrir menú"
        >
          <i className="bi bi-list fs-5" />
        </button>

        <div className="collapse navbar-collapse" id="navMain">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            {enlaces.map((enlace) => {
              const count = enlace.badge ? contarBadge(enlace.badge) : 0;

              return (
                <li className="nav-item" key={enlace.to}>
                  <NavLink
                    to={enlace.to}
                    end={enlace.end}
                    className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                  >
                    <i className={`bi ${enlace.icon}`} />
                    {enlace.label}
                    {count > 0 && (
                      <span className="badge bg-danger ms-1">{count > 9 ? "9+" : count}</span>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <div className="navbar-actions">
            <button
              className="icon-btn"
              onClick={toggleTheme}
              title={theme === "light" ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
              aria-label="Cambiar tema"
            >
              <i className={`bi ${theme === "light" ? "bi-moon-stars" : "bi-sun"}`} />
            </button>

            <div className="user-chip">
              <span className="avatar">{inicial}</span>
              <span className="meta d-none d-lg-flex">
                <strong>{nombre}</strong>
                <span>{rolLabel}</span>
              </span>
            </div>

            <button className="icon-btn" onClick={salir} title="Cerrar sesión" aria-label="Cerrar sesión">
              <i className="bi bi-box-arrow-right" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
