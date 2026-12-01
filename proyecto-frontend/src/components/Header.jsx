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
  const [menu, setMenu] = useState(null);
  const { cartCount, fetchCartCount, clearCartCount } = useCart();
  const signedIn = Boolean(localStorage.getItem('token'));
  const isAdmin = signedIn && localStorage.getItem('isAdmin') === 'true';
  const open = menu?.route === location.key ? menu.panel : null;

  useEffect(() => {
    fetchCartCount();
  }, [location.pathname, fetchCartCount]);

  useEffect(() => {
    if (!open) return;
    function handlePointer(event) {
      if (!headerRef.current?.contains(event.target)) setMenu(null);
    }
    function handleKey(event) {
      if (event.key === 'Escape') {
        setMenu(null);
        headerRef.current?.querySelector('[aria-expanded="true"]')?.focus();
      }
    }
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  function toggle(panel) {
    setMenu(open === panel ? null : { panel, route: location.key });
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('isAdmin');
    clearCartCount();
    setMenu(null);
    navigate('/');
  }

  return (
    <header className="site-header" ref={headerRef}>
      <div className="header-inner">
        <Link className="wordmark" to="/home" onClick={() => setMenu(null)}>
          <span className="brand-mark" aria-hidden="true">P</span>
          PosterDream
        </Link>

        <div className="quick-nav" role="navigation" aria-label="Accesos rápidos">
          {links.slice(0, 2).map(([label, path]) => (
            <NavLink key={path} to={path} onClick={() => setMenu(null)}>{label}</NavLink>
          ))}
        </div>

        <nav className={'primary-nav' + (open === 'nav' ? ' is-open' : '')}
          id="primary-navigation" aria-label="Navegación principal">
          {links.map(([label, path], index) => (
            <NavLink key={path} to={path} className={index < 2 ? 'quick-link-' + index : undefined} onClick={() => setMenu(null)}>{label}</NavLink>
          ))}
          {isAdmin && <NavLink to="/admin" onClick={() => setMenu(null)}>Admin</NavLink>}
        </nav>

        <div className="header-actions">
          <NavLink className="cart-link" to="/carrito" aria-label={`Carrito, ${cartCount} productos`} onClick={() => setMenu(null)}>
            <span className="cart-symbol" aria-hidden="true" />
            <span className="cart-label">Carrito</span>
            <span className="cart-count" aria-hidden="true">{cartCount > 99 ? '99+' : cartCount}</span>
          </NavLink>

          <div className="account-anchor">
            {signedIn ? (
              <>
                <button className="icon-button" aria-label="Mi cuenta"
                  aria-expanded={open === 'account'} aria-controls="account-panel" onClick={() => toggle('account')}>
                  <span className="person-symbol" aria-hidden="true" />
                </button>
                <div id="account-panel" className="account-panel" hidden={open !== 'account'}>
                  <Link to="/perfil" onClick={() => setMenu(null)}>Ver perfil</Link>
                  {isAdmin && <Link to="/admin" onClick={() => setMenu(null)}>Administración</Link>}
                  <button type="button" onClick={logout}>Cerrar sesión</button>
                </div>
              </>
            ) : (
              <Link className="icon-button" to="/login" aria-label="Iniciar sesión" title="Iniciar sesión">
                <span className="person-symbol" aria-hidden="true" />
              </Link>
            )}
          </div>

          <button className="icon-button navigation-toggle" aria-label="Menú"
            aria-expanded={open === 'nav'} aria-controls="primary-navigation" onClick={() => toggle('nav')}>
            <span className="menu-symbol" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
