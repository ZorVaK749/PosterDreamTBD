import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import { API_URL } from '../config';
import '../assets/stylelogin.css';

async function sendAuth(action, values) {
  const response = await fetch(`${API_URL}/api/auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'No se pudo completar la solicitud.');
  return data;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [loginEmail, setLoginEmail] = useState('');
  const [loginError, setLoginError] = useState('');
  const [registerMessage, setRegisterMessage] = useState(null);
  const [signingIn, setSigningIn] = useState(false);
  const [registering, setRegistering] = useState(false);

  async function handleLogin(event) {
    event.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget));
    setLoginError('');
    setSigningIn(true);
    try {
      const data = await sendAuth('login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('isAdmin', data.isAdmin);
      navigate('/home');
    } catch (error) {
      setLoginError(error.message);
    } finally {
      setSigningIn(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { confirmPassword, ...values } = Object.fromEntries(new FormData(form));
    if (values.password !== confirmPassword) {
      setRegisterMessage({ text: 'Las contraseñas no coinciden.', error: true });
      return;
    }
    setRegisterMessage(null);
    setRegistering(true);
    try {
      await sendAuth('register', values);
      setLoginEmail(values.email);
      form.reset();
      setRegisterMessage({ text: 'Cuenta creada. Ya puedes ingresar con tu correo.' });
    } catch (error) {
      setRegisterMessage({ text: error.message, error: true });
    } finally {
      setRegistering(false);
    }
  }

  return (
    <div className="site-shell auth-shell">
      <header className="auth-header">
        <div className="auth-header-inner">
          <Link className="wordmark" to="/home">
            <span className="brand-mark" aria-hidden="true">P</span>
            PosterDream
          </Link>
          <form className="login-form" aria-label="Inicio de sesión" onSubmit={handleLogin}>
            <label>Correo
              <input name="email" type="email" autoComplete="username" value={loginEmail}
                onChange={event => setLoginEmail(event.target.value)} required />
            </label>
            <label>Contraseña
              <input name="password" type="password" autoComplete="current-password" required />
            </label>
            <button className="button-primary" type="submit" disabled={signingIn}>
              {signingIn ? 'Ingresando…' : 'Ingresar'}
            </button>
            {loginError && <p className="form-message is-error" role="alert">{loginError}</p>}
          </form>
        </div>
      </header>

      <main className="auth-main">
        <section className="auth-intro" aria-labelledby="auth-title">
          <h1 id="auth-title">Donde tus sueños pueden convertirse en el poster perfecto...</h1>
          <p>Descubre nuestra colección exclusiva y decora tus espacios con estilo.</p>
          <Link to="/productos" className="button-secondary">Explorar catálogo <span aria-hidden="true">→</span></Link>
        </section>

        <section className="register-panel">
          <h2>Registro de Usuario</h2>
          <p>Crea tu cuenta para guardar tu carrito y hacer pedidos.</p>
          <form className="register-form" onSubmit={handleRegister}>
            <label className="field-wide">Nombre y apellido
              <input name="nombre" autoComplete="name" required />
            </label>
            <label className="field-wide">Correo electrónico
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>Contraseña
              <input name="password" type="password" autoComplete="new-password" minLength={6} required />
            </label>
            <label>Confirmar contraseña
              <input name="confirmPassword" type="password" autoComplete="new-password" minLength={6} required />
            </label>
            <label className="field-wide">RUT
              <input name="rut" placeholder="Ej. 12345678-9" required />
            </label>
            <label className="field-wide">Dirección
              <input name="direccion" autoComplete="street-address" minLength={10} required />
            </label>
            {registerMessage && (
              <p className={'form-message field-wide' + (registerMessage.error ? ' is-error' : '')}
                role={registerMessage.error ? 'alert' : 'status'}>
                {registerMessage.text}
              </p>
            )}
            <button className="button-primary field-wide" type="submit" disabled={registering}>
              {registering ? 'Creando cuenta…' : 'Crear cuenta'}
            </button>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}
