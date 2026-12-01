import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { API_URL } from '../config';

const categorias = [
  ['games', 'Videojuegos'],
  ['terror', 'Terror'],
  ['anime', 'Anime']
];

export default function AdminProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const editing = Boolean(id);
  const url = `${API_URL}/api/productos${editing ? '/' + id : ''}`;
  const product = request?.id === id ? request?.product : null;
  const loadError = request?.id === id ? request?.error : '';

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    async function loadProduct() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'No se pudo cargar el producto.');
        setRequest({ id, product: data });
      } catch (error) {
        if (!controller.signal.aborted) setRequest({ id, error: error.message });
      }
    }

    loadProduct();
    return () => controller.abort();
  }, [id, url]);

  async function handleSubmit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const values = Object.fromEntries(fields);
    values.precio = Number(values.precio);
    setSaving(true);
    setSaveError('');

    try {
      const response = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': localStorage.getItem('token')
        },
        body: JSON.stringify(values)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'No se pudo guardar el producto.');
      navigate('/admin/productos');
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  }

  const currentCategory = product?.categoria;
  return (
    <div>
      <div className="admin-page-header">
        <h1>{editing ? 'Editar Producto' : 'Crear Nuevo Producto'}</h1>
        <Link to="/admin/productos" className="acciones-btn">Volver a productos</Link>
      </div>

      {loadError && <p className="form-message is-error" role="alert">{loadError}</p>}
      {editing && !product && !loadError && <p role="status">Cargando producto…</p>}
      {(!editing || product) && (
        <form key={id ?? 'nuevo'} className="admin-form" onSubmit={handleSubmit}>
          <label htmlFor="productName">Nombre del Producto:</label>
          <input id="productName" name="nombre" defaultValue={product?.nombre} required />

          <label htmlFor="productPrice">Precio:</label>
          <input id="productPrice" name="precio" type="number" min="0" step="any" defaultValue={product?.precio} required />

          <label htmlFor="productImage">URL de la Imagen:</label>
          <input id="productImage" name="imagen" defaultValue={product?.imagen} required />

          <label htmlFor="productCategory">Categoría:</label>
          <select id="productCategory" name="categoria" defaultValue={currentCategory ?? ''} required>
            <option value="">Seleccione una categoría</option>
            {categorias.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            {currentCategory && !categorias.some(([value]) => value === currentCategory) && (
              <option value={currentCategory}>{currentCategory}</option>
            )}
          </select>

          <label htmlFor="productDescription">Descripción (Opcional):</label>
          <textarea id="productDescription" name="descripcion" defaultValue={product?.descripcion} />

          {saveError && <p className="form-message is-error" role="alert">{saveError}</p>}
          <button type="submit" className="admin-btn" disabled={saving}>
            {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Agregar Producto'}
          </button>
        </form>
      )}
    </div>
  );
}
