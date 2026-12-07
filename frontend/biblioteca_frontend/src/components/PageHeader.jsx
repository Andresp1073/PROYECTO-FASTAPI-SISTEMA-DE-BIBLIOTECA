// src/components/PageHeader.jsx
import { Link } from "react-router-dom";

export default function PageHeader({ icon, title, subtitle, actions, backTo, onBack, badge }) {
  return (
    <div className="page-head">
      <div className="page-head-main">
        {onBack ? (
          <button
            type="button"
            className="icon-btn"
            onClick={onBack}
            aria-label="Volver"
            title="Volver"
          >
            <i className="bi bi-arrow-left" />
          </button>
        ) : (
          backTo && (
            <Link to={backTo} className="icon-btn" aria-label="Volver" title="Volver">
              <i className="bi bi-arrow-left" />
            </Link>
          )
        )}

        {icon && (
          <div className="icon-badge">
            <i className={`bi ${icon}`} />
          </div>
        )}

        <div>
          <h1 className="page-title">
            {title}
            {badge ? <span className="badge text-bg-warning ms-2 align-middle">{badge}</span> : null}
          </h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>

      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}
