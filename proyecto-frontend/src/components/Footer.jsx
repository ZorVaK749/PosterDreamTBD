import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Link className="footer-brand" to="/home">PosterDream</Link>
          <p>© {new Date().getFullYear()} PosterDream</p>
        </div>
        <nav aria-label="Enlaces de pie de página">
          <Link to="/productos">Catálogo</Link>
          <Link to="/nosotros">Nosotros</Link>
          <Link to="/contacto">Contacto</Link>
        </nav>
      </div>
    </footer>
  );
}
