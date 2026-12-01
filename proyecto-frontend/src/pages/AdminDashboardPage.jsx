import { Link } from 'react-router-dom';

export default function AdminDashboardPage() {
  return (
    <>
      <h1>Administración</h1>
      <p className="muted">Gestiona el catálogo y las cuentas de la tienda.</p>
      <div className="admin-shortcuts">
        <Link to="/admin/productos">
          <strong>Productos</strong>
          <span>Revisa el catálogo y agrega pósters.</span>
        </Link>
        <Link to="/admin/usuarios">
          <strong>Usuarios</strong>
          <span>Consulta cuentas y gestiona sus roles.</span>
        </Link>
      </div>
    </>
  );
}
