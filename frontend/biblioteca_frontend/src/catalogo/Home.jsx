// src/catalogo/Home.jsx
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user, isAdmin } = useAuth();

  const nombre = String(user?.nombre ?? user?.email ?? "").trim();
  const primerNombre = nombre.split(" ")[0] || "lector";

  const accesos = isAdmin
    ? [
        { to: "/admin/libros", icon: "bi-book", title: "Libros", desc: "Administra el catálogo" },
        { to: "/admin/prestamos", icon: "bi-clipboard-check", title: "Préstamos", desc: "Controla devoluciones" },
        { to: "/admin/solicitudes", icon: "bi-envelope-check", title: "Solicitudes", desc: "Aprueba o rechaza" },
        { to: "/admin/usuarios", icon: "bi-people", title: "Usuarios", desc: "Gestiona cuentas" },
      ]
    : [
        { to: "/libros", icon: "bi-book", title: "Catálogo", desc: "Explora los libros disponibles" },
        { to: "/categorias", icon: "bi-tags", title: "Categorías", desc: "Navega por temática" },
        { to: "/prestamos", icon: "bi-journal-check", title: "Mis préstamos", desc: "Consulta tus libros" },
        { to: "/notificaciones", icon: "bi-bell", title: "Notificaciones", desc: "Revisa tus avisos" },
      ];

  return (
    <div className="container page">
      <section className="hero">
        <div className="row align-items-center g-4">
          <div className="col-lg-7">
            <span className="hero-eyebrow">
              <i className="bi bi-stars" /> Biblioteca digital
            </span>

            <h1 className="hero-title">
              Hola, {primerNombre}. <br />
              Tu próxima lectura te espera.
            </h1>

            <p className="hero-text">
              Explora la colección académica, solicita préstamos en línea y mantente al día
              con el estado de tus libros desde un solo lugar.
            </p>

            <div className="hero-actions">
              {isAdmin ? (
                <>
                  <Link to="/admin" className="btn btn-light btn-lg">
                    <i className="bi bi-speedometer2 me-2" />
                    Ir al panel
                  </Link>
                  <Link to="/admin/libros" className="btn btn-ghost btn-lg">
                    <i className="bi bi-book me-2" />
                    Gestionar libros
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/libros" className="btn btn-light btn-lg">
                    <i className="bi bi-search me-2" />
                    Explorar catálogo
                  </Link>
                  <Link to="/prestamos" className="btn btn-ghost btn-lg">
                    <i className="bi bi-journal-check me-2" />
                    Mis préstamos
                  </Link>
                </>
              )}
            </div>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>24/7</strong>
                <span>Catálogo disponible</span>
              </div>
              <div className="hero-stat">
                <strong>Online</strong>
                <span>Solicitudes de préstamo</span>
              </div>
              <div className="hero-stat">
                <strong>Al día</strong>
                <span>Notificaciones</span>
              </div>
            </div>
          </div>

          <div className="col-lg-5 d-none d-lg-block">
            <div className="surface-pad" style={{ borderRadius: 20, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.18)" }}>
              <div className="d-flex align-items-center gap-3 mb-3">
                <span className="brand-mark" style={{ background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.25)", boxShadow: "none" }}>
                  <i className="bi bi-quote" />
                </span>
                <div>
                  <div className="fw-bold" style={{ color: "#fff" }}>Lectura que transforma</div>
                  <div className="small" style={{ color: "#c7d2fe" }}>Colección académica</div>
                </div>
              </div>
              <p className="mb-0" style={{ color: "#e0e7ff", lineHeight: 1.65, fontSize: "0.92rem" }}>
                “Una biblioteca no es un lujo sino una de las necesidades de la vida.”
                <span className="d-block mt-2" style={{ color: "#a5b4fc", fontSize: "0.8rem" }}>
                  — Henry Ward Beecher
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-4">
        <div className="section-head">
          <h2 className="section-title">
            <i className="bi bi-lightning-charge me-2" />
            Accesos rápidos
          </h2>
        </div>

        <div className="row g-3">
          {accesos.map((a) => (
            <div className="col-12 col-sm-6 col-xl-3" key={a.to}>
              <Link to={a.to} className="text-decoration-none">
                <div className="feature-card">
                  <div className="feature-icon">
                    <i className={`bi ${a.icon}`} />
                  </div>
                  <h3>{a.title}</h3>
                  <p>{a.desc}</p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4">
        <div className="row g-3">
          <div className="col-12 col-lg-4">
            <div className="feature-card">
              <div className="feature-icon"><i className="bi bi-journals" /></div>
              <h3>Catálogo virtual</h3>
              <p>Explora la colección completa con búsqueda por título, autor y categoría.</p>
            </div>
          </div>
          <div className="col-12 col-lg-4">
            <div className="feature-card accent">
              <div className="feature-icon"><i className="bi bi-calendar-check" /></div>
              <h3>Préstamos en línea</h3>
              <p>Solicita libros desde cualquier lugar y recógelos en la biblioteca.</p>
            </div>
          </div>
          <div className="col-12 col-lg-4">
            <div className="feature-card teal">
              <div className="feature-icon"><i className="bi bi-bell" /></div>
              <h3>Notificaciones</h3>
              <p>Recibe alertas sobre aprobaciones, rechazos y vencimientos.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
