import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

export default function MainLayout() {
  return (
    <div className="site-shell">
      <Header />
      <div className="site-main"><Outlet /></div>
      <Footer />
    </div>
  );
}
