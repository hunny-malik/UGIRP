import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

import Layout from './components/Layout';
import Home from './pages/Home';
import FileComplaint from './pages/FileComplaint';
import Dashboard from './pages/Dashboard';
import TrackSingle from './pages/TrackSingle';
import AdminPortal from './pages/AdminPortal';
import Analytics from './pages/Analytics';
import About from './pages/About';
import AIDemo from './pages/AIDemo';
import Profile from './pages/Profile';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="file" element={<FileComplaint />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="track" element={<TrackSingle />} />
          <Route path="admin" element={<AdminPortal />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="about" element={<About />} />
          <Route path="demo" element={<AIDemo />} />
          <Route path="profile" element={<Profile />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
