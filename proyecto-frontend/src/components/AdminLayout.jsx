import { Navigate, NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  if (!localStorage.getItem('token')) return <Navigate to="/login" replace />;
  if (localStorage.getItem('isAdmin') !== 'true') return <Navigate to="/home" replace />;

  return (
    <main className="admin-main">
      <aside className="admin-sidebar">
        <h2>Panel admin</h2>
        <nav aria-label="Administración">
          <NavLink to="/admin" end>Resumen</NavLink>
          <NavLink to="/admin/productos">Gestión de Productos</NavLink>
          <NavLink to="/admin/usuarios">Gestión de Usuarios</NavLink>
        </nav>
      </aside>
      <section className="admin-content"><Outlet /></section>
    </main>
  );
}
