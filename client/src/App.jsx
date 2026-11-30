import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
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

export default function App() {
  const [lang, setLang] = useState('en');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar lang={lang} onToggleLang={() => setLang((l) => (l === 'en' ? 'bn' : 'en'))} />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage lang={lang} />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/doctors/:slug" element={<DoctorProfilePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/appointments" element={<BookAppointmentPage />} />
          <Route path="/appointments/manage" element={<ManageAppointmentPage />} />
          <Route path="/patient-guide" element={<PatientGuidePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/journal/:slug" element={<JournalPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
