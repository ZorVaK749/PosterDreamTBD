import { useState, useEffect } from 'react';
import { API_URL } from '../config';
import ProductCard from '../components/ProductCard';

export default function ProductsPage() {
  const [request, setRequest] = useState({ productos: null, error: '' });

  useEffect(() => {
    const controller = new AbortController();
    async function cargarProductos() {
      try {
        const response = await fetch(`${API_URL}/api/productos`, { signal: controller.signal });
        if (!response.ok) throw new Error('No se pudo cargar el catálogo.');
        setRequest({ productos: await response.json(), error: '' });
      } catch {
        if (!controller.signal.aborted) setRequest({ productos: [], error: 'No se pudo cargar el catálogo.' });
      }
    }
    cargarProductos();
    return () => controller.abort();
  }, []);

  const { productos, error } = request;
  return (
    <main className="catalog-page">
      <section className="productos-hero">
        <h1>Nuestros Posters</h1>
        <p>Descubre nuestra colección exclusiva de posters</p>
      </section>

      <section className="catalog-collection" aria-label="Productos">
        {!productos && <p role="status">Cargando productos…</p>}
        {error && <p role="alert">{error}</p>}
        {productos?.length === 0 && !error && <p>El catálogo está vacío.</p>}
        {productos?.length > 0 && (
          <div className="productos-grid">
            {productos.map(producto => <ProductCard key={producto._id} producto={producto} />)}
          </div>
        )}
      </section>
    </main>
  );
}
