import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/useCart';

const links = [
  ['Inicio', '/home'],
  ['Catálogo', '/productos'],
  ['Nosotros', '/nosotros'],
  ['Blog', '/blogs'],
  ['Contacto', '/contacto']
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const headerRef = useRef(null);
  const [accountRoute, setAccountRoute] = useState(null);
  const { cartCount, fetchCartCount, clearCartCount } = useCart();
  const signedIn = Boolean(localStorage.getItem('token'));
  const isAdmin = signedIn && localStorage.getItem('isAdmin') === 'true';
  const accountOpen = accountRoute === location.key;

  useEffect(() => {
    fetchCartCount();
  }, [location.pathname, fetchCartCount]);

  useEffect(() => {
    if (!accountOpen) return;
    function handlePointer(event) {
      if (!headerRef.current?.contains(event.target)) setAccountRoute(null);
    }
    function handleKey(event) {
      if (event.key === 'Escape') {
        setAccountRoute(null);
        headerRef.current?.querySelector('[aria-expanded="true"]')?.focus();
      }
    }
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [accountOpen]);

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('isAdmin');
    clearCartCount();
    setAccountRoute(null);
    navigate('/');
  }

  return (
    <header className="site-header" ref={headerRef}>
      <div className="header-inner">
        <Link className="wordmark" to="/home" onClick={() => setAccountRoute(null)}>
          <span className="brand-mark" aria-hidden="true">P</span>
          PosterDream
        </Link>

        <nav className="primary-nav" aria-label="Navegación principal">
          {links.map(([label, path]) => (
            <NavLink key={path} to={path} onClick={() => setAccountRoute(null)}>{label}</NavLink>
          ))}
          {isAdmin && <NavLink to="/admin" onClick={() => setAccountRoute(null)}>Admin</NavLink>}
        </nav>

        <div className="header-actions">
          <NavLink className="cart-link" to="/carrito" aria-label={`Carrito, ${cartCount} productos`} onClick={() => setAccountRoute(null)}>
            <span className="cart-symbol" aria-hidden="true" />
            <span className="cart-label">Carrito</span>
            <span className="cart-count" aria-hidden="true">{cartCount > 99 ? '99+' : cartCount}</span>
          </NavLink>

          <div className="account-anchor">
            {signedIn ? (
              <>
                <button className="icon-button" aria-label="Mi cuenta"
                  aria-expanded={accountOpen} aria-controls="account-panel"
                  onClick={() => setAccountRoute(accountOpen ? null : location.key)}>
                  <span className="person-symbol" aria-hidden="true" />
                </button>
                <div id="account-panel" className="account-panel" hidden={!accountOpen}>
                  <Link to="/perfil" onClick={() => setAccountRoute(null)}>Ver perfil</Link>
                  {isAdmin && <Link to="/admin" onClick={() => setAccountRoute(null)}>Administración</Link>}
                  <button type="button" onClick={logout}>Cerrar sesión</button>
                </div>
              </>
            ) : (
              <Link className="icon-button" to="/login" aria-label="Iniciar sesión" title="Iniciar sesión">
                <span className="person-symbol" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
