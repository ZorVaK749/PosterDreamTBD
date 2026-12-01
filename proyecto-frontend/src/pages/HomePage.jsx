import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <main className="home-page">
      <section className="hero">
        <h1>Bienvenido a PosterDream</h1>
        <p className="home-slogan">Donde tus sueños pueden convertirse en el poster perfecto para tu pared.</p>
        <p>Descubre nuestra colección exclusiva y decora tus espacios con estilo.</p>
        <Link className="button-primary" to="/productos">Ver catálogo <span aria-hidden="true">→</span></Link>
      </section>

      <section className="features" aria-label="Lo que ofrece PosterDream">
        <article className="feature-card">
          <h2>Posters Personalizados</h2>
          <p>Crea posters únicos con tus imágenes favoritas y diseños exclusivos. Calidad premium y entrega rápida.</p>
        </article>
        <article className="feature-card">
          <h2>Envío Gratis</h2>
          <p>Disfruta de envío gratuito en pedidos superiores a $30.000. Recibe tus posters en la puerta de tu casa.</p>
        </article>
        <article className="feature-card">
          <h2>Colecciones Exclusivas</h2>
          <p>Explora nuestras colecciones temáticas limitadas con diseños de artistas emergentes y consagrados.</p>
        </article>
      </section>
    </main>
  );
}
