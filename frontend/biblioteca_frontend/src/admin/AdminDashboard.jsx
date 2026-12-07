// src/admin/AdminDashboard.jsx
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader.jsx";

const MODULOS = [
  {
    to: "/admin/libros",
    icon: "bi-book",
    title: "Libros",
    desc: "CRUD completo y portadas",
    tone: "",
  },
  {
    to: "/admin/categorias",
    icon: "bi-tags",
    title: "Categorías",
    desc: "Organiza la colección",
    tone: "info",
  },
  {
    to: "/admin/prestamos",
    icon: "bi-clipboard-check",
    title: "Préstamos",
    desc: "Listar, filtrar y devolver",
    tone: "success",
  },
  {
    to: "/admin/solicitudes",
    icon: "bi-envelope-check",
    title: "Solicitudes",
    desc: "Aprobar o rechazar",
    tone: "accent",
  },
  {
    to: "/admin/usuarios",
    icon: "bi-people",
    title: "Usuarios",
    desc: "Listar, editar y resetear",
    tone: "danger",
  },
  {
    to: "/admin/carga-masiva",
    icon: "bi-upload",
    title: "Carga masiva",
    desc: "Importación desde CSV",
    tone: "info",
  },
];

export default function AdminDashboard() {
  return (
    <div className="container page">
      <PageHeader
        icon="bi-speedometer2"
        title="Panel de administración"
        subtitle="Gestiona el catálogo, préstamos y usuarios desde un solo lugar."
        actions={
          <Link to="/libros" className="btn btn-outline-primary">
            <i className="bi bi-box-arrow-up-right me-2" />
            Ver catálogo
          </Link>
        }
      />

      <div className="row g-3">
        {MODULOS.map((m) => (
          <div className="col-12 col-sm-6 col-xl-4" key={m.to}>
            <Link to={m.to} className="text-decoration-none">
              <div className="stat-card">
                <div className={`stat-icon ${m.tone}`}>
                  <i className={`bi ${m.icon}`} />
                </div>
                <div>
                  <div className="stat-value">{m.title}</div>
                  <div className="stat-desc">{m.desc}</div>
                </div>
                <i className="bi bi-arrow-right ms-auto text-body-secondary" />
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="surface surface-pad mt-4">
        <div className="d-flex align-items-start gap-3">
          <div className="icon-badge accent">
            <i className="bi bi-lightbulb" />
          </div>
          <div>
            <h2 className="section-title mb-1">Consejo</h2>
            <p className="text-body-secondary mb-0 small">
              Revisa periódicamente la sección <strong>Solicitudes</strong> para aprobar los
              préstamos pendientes y mantén actualizado el estado de los libros en
              <strong> Libros</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
