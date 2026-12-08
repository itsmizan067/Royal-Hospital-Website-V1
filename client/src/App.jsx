import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import PublicVisitTracker from './components/PublicVisitTracker.jsx';
import { LanguageProvider } from './context/LanguageContext.jsx';
import { SiteContentProvider } from './context/SiteContentContext.jsx';
import AboutPage from './pages/AboutPage.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import DoctorProfilePage from './pages/DoctorProfilePage.jsx';
import DoctorsPage from './pages/DoctorsPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import HomePage from './pages/HomePage.jsx';
import JournalPage from './pages/JournalPage.jsx';
import ManageAppointmentPage from './pages/ManageAppointmentPage.jsx';
import PatientGuidePage from './pages/PatientGuidePage.jsx';
import ServiceDetailPage from './pages/ServiceDetailPage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';
import AdminPortalRoutes from './routes/AdminPortalRoutes.jsx';

function AppShell() {
  const location = useLocation();
  const isAdminRoute =
    location.pathname === '/admin' || location.pathname.startsWith('/admin/');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  // Completely isolated Admin Portal shell — inherits zero public website chrome
  if (isAdminRoute) {
    return (
      <Routes>
        <Route path="/admin/*" element={<AdminPortalRoutes />} />
      </Routes>
    );
  }

  return (
    <SiteContentProvider>
      <PublicVisitTracker />
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main key={location.pathname} className="page-transition" style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/doctors/:slug" element={<DoctorProfilePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:slug" element={<ServiceDetailPage />} />
            <Route path="/appointments" element={<BookAppointmentPage />} />
            <Route path="/appointments/manage" element={<ManageAppointmentPage />} />
            <Route path="/patient-guide" element={<PatientGuidePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/blog" element={<JournalPage />} />
            <Route path="/blog/:slug" element={<JournalPage />} />
            <Route path="/journal" element={<JournalPage />} />
            <Route path="/journal/:slug" element={<JournalPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </SiteContentProvider>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}
