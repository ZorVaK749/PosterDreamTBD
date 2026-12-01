import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../config';

function AdminProductsPage() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProductos = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/productos`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al cargar productos");
      setProductos(data);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductos();
  }, []); // [] = ejecutar solo una vez

  const handleDelete = async (productoId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar este producto?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/productos/${productoId}`, {
        method: 'DELETE',
        headers: {
          'x-auth-token': token // ¡Enviamos el token de admin!
        }
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error al eliminar');
      }

      alert('¡Producto eliminado con éxito!');

      fetchProductos();

    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <h1>Gestión de Productos</h1>
        <Link to="/admin/productos/nuevo" className="admin-btn">Agregar Nuevo Producto</Link>
      </div>

      <h2>Productos Existentes</h2>
      <div className="table-container">
        <table id="productsTable" aria-label="Productos existentes">
          <thead>
            <tr>
              <th>ID (MongoDB)</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4">Cargando productos...</td></tr>
            ) : productos.length === 0 ? (
              <tr><td colSpan="4">No hay productos para mostrar.</td></tr>
            ) : (
              productos.map(producto => (
                <tr key={producto._id}>
                  <td data-label="ID (MongoDB)"><code>{producto._id}</code></td>
                  <td data-label="Nombre">{producto.nombre}</td>
                  <td data-label="Precio">${producto.precio}</td>
                  <td data-label="Acciones">
                    <div className="table-actions">
                      <Link className="acciones-btn" to={'/admin/productos/' + producto._id + '/editar'}>Editar</Link>
                      <button
                        className="acciones-btn delete-btn"
                        onClick={() => handleDelete(producto._id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminProductsPage;
