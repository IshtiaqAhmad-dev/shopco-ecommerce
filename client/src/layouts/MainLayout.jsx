import { Outlet } from 'react-router-dom';
import PromoBar from '../components/PromoBar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MainLayout = () => (
  <div className="flex min-h-screen flex-col">
    <PromoBar />
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default MainLayout;
