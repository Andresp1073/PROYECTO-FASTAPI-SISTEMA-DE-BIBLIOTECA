// src/components/AuthLayout.jsx
import { Link } from "react-router-dom";

export default function AuthLayout({
  eyebrow = "Acceso seguro",
  title,
  subtitle,
  children,
  footer,
  points = [
    { icon: "bi-journals", text: "Catálogo académico siempre disponible" },
    { icon: "bi-calendar-check", text: "Solicita y gestiona préstamos en línea" },
    { icon: "bi-bell", text: "Notificaciones del estado de tus solicitudes" },
  ],
}) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <Link to="/" className="auth-aside-brand text-decoration-none">
          <span className="brand-mark">
            <i className="bi bi-journal-bookmark-fill" />
          </span>
          <span>Biblioteca Académica</span>
        </Link>

        <div className="auth-aside-copy">
          <h2>El conocimiento de tu biblioteca, a un clic.</h2>
          <p>
            Explora la colección, solicita préstamos y revisa el estado de tus libros
            desde cualquier lugar.
          </p>

          <ul className="auth-aside-points">
            {points.map((p) => (
              <li key={p.text}>
                <i className={`bi ${p.icon}`} />
                {p.text}
              </li>
            ))}
          </ul>
        </div>

        <div className="auth-aside-footer">
          © {new Date().getFullYear()} Biblioteca Académica — Gestión bibliotecaria
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <Link to="/" className="mobile-brand text-decoration-none">
            <span className="brand-mark">
              <i className="bi bi-journal-bookmark-fill" />
            </span>
            <span>Biblioteca Académica</span>
          </Link>

          {eyebrow && <div className="auth-eyebrow">{eyebrow}</div>}
          <h1 className="auth-title">{title}</h1>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}

          {children}

          {footer && <div className="mt-4 text-center small text-body-secondary">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
