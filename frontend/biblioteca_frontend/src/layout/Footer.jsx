// src/layout/Footer.jsx
export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2">
        <span>
          <i className="bi bi-journal-bookmark-fill me-2 text-primary" />
          <strong>Biblioteca Académica</strong> — Sistema de gestión bibliotecaria
        </span>
        <span>
          Desarrollado por <a href="https://github.com/andrudev7" target="_blank" rel="noreferrer">andrudev7</a>
        </span>
      </div>
    </footer>
  );
}
