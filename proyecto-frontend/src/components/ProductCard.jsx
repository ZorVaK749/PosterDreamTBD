import { Link } from 'react-router-dom';

const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });

export default function ProductCard({ producto }) {
  return (
    <article className="producto-card">
      <img className="producto-imagen" src={producto.imagen} alt={producto.nombre} loading="lazy" />
      <div className="producto-card-body">
        {producto.categoria && <p className="producto-categoria">{producto.categoria}</p>}
        <h3>{producto.nombre}</h3>
        <p className="precio">{clp.format(producto.precio)}</p>
        <Link to={`/productos/${producto._id}`} className="btn-agregar"
          aria-label={`Ver detalle de ${producto.nombre}`}>Ver detalle <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  );
}
