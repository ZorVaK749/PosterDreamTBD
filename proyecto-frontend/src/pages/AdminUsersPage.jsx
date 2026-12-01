import React, { useState, useEffect } from 'react';
import { API_URL } from '../config';

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/users`, {
        headers: { 'x-auth-token': token }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al cargar usuarios');
      setUsers(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (userId) => {
    if (!window.confirm('¿Seguro que quieres eliminar a este usuario?')) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/users/${userId}`, {
        method: 'DELETE',
        headers: { 'x-auth-token': token }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      alert(data.message);
      fetchUsers(); // Recargar la lista
    } catch (error) {
      alert(error.message);
    }
  };

  const handleToggleAdmin = async (userId) => {
    if (!window.confirm('¿Seguro que quieres cambiar el estado de admin de este usuario?')) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/users/toggle-admin/${userId}`, {
        method: 'PUT',
        headers: { 'x-auth-token': token }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      alert('Estado de admin actualizado');
      fetchUsers(); // Recargar la lista
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div>
      <h1>Gestión de Usuarios</h1>
      <div className="table-container">
        <table id="usersTable" aria-label="Usuarios registrados">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Es Admin</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5">Cargando usuarios...</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan="5">No hay usuarios para mostrar.</td></tr>
            ) : (
              users.map(user => (
                <tr key={user._id}>
                  <td data-label="ID"><code>{user._id}</code></td>
                  <td data-label="Nombre">{user.nombre}</td>
                  <td data-label="Correo">{user.email}</td>
                  <td data-label="Rol"><span className="admin-badge">{user.isAdmin ? 'Administrador' : 'Cliente'}</span></td>
                  <td data-label="Acciones">
                    <div className="table-actions">
                      <button className="acciones-btn" onClick={() => handleToggleAdmin(user._id)}>
                        {user.isAdmin ? 'Quitar Admin' : 'Hacer Admin'}
                      </button>
                      <button className="acciones-btn delete-btn" onClick={() => handleDelete(user._id)}>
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

export default AdminUsersPage;
