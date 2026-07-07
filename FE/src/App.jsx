import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Tickets from './pages/Tickets';
import Network from './pages/Network';
import Settings from './pages/Settings';
import Users from './pages/Users';
import Login from './pages/Login';
import { useAuth } from './context/AuthContext';
import './styles/global.css';

const pageVariants = {
  initial: { opacity: 0, y: 15, scale: 0.98 },
  in: { opacity: 1, y: 0, scale: 1 },
  out: { opacity: 0, y: -15, scale: 0.98 }
};

const pageTransition = {
  type: "tween",
  ease: "easeInOut",
  duration: 0.25
};

function RouteTransition({ children }) {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      style={{ width: '100%', height: '100%' }}
    >
      {children}
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<RouteTransition><Dashboard /></RouteTransition>} />
        <Route path="/tickets" element={<RouteTransition><Tickets /></RouteTransition>} />
        <Route path="/network" element={<RouteTransition><Network /></RouteTransition>} />
        <Route path="/users" element={<RouteTransition><Users /></RouteTransition>} />
        <Route path="/settings" element={<RouteTransition><Settings /></RouteTransition>} />
        <Route path="*" element={<RouteTransition><Dashboard /></RouteTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

function AppContent() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="login"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          style={{ width: '100%', height: '100vh' }}
        >
          <Login />
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <AnimatedRoutes />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <AppContent />
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
