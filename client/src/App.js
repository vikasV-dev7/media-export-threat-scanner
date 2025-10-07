import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { motion} from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Homepage from './pages/Homepage';
import InstagramScanner from './pages/InstagramScanner';
import WhatsAppScanner from './pages/WhatsAppScanner';
import TelegramScanner from './pages/TelegramScanner';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="App min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 dark:bg-gradient-to-br dark:from-slate-900 dark:via-blue-900 dark:to-slate-900">
          <Navbar />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Routes>
              <Route path="/" element={<Homepage />} />
              <Route path="/instagram-scanner" element={<InstagramScanner />} />
              <Route path="/whatsapp-scanner" element={<WhatsAppScanner />} />
              <Route path="/telegram-scanner" element={<TelegramScanner />} />
            </Routes>
          </motion.div>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;