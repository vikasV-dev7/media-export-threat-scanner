// client/src/components/Header.js
import React from 'react';
import { motion } from 'framer-motion';
import { FaShieldAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const Header = () => {
  const navigate = useNavigate();

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="glass p-4 sticky top-0 z-50"
    >
      <div className="container mx-auto flex items-center justify-between">
        <motion.div
          whileHover={{ scale: 1.05 }}
          onClick={() => navigate('/')}
          className="flex items-center cursor-pointer"
        >
          <FaShieldAlt className="text-purple-400 text-2xl mr-3" />
          <h1 className="text-xl font-bold text-white">
            Media Threat Scanner
          </h1>
        </motion.div>
        
        <nav className="hidden md:flex space-x-6">
          <button
            onClick={() => navigate('/instagram-scanner')}
            className="text-gray-300 hover:text-white transition-colors"
          >
            Instagram
          </button>
          <button
            onClick={() => navigate('/whatsapp-scanner')}
            className="text-gray-300 hover:text-white transition-colors"
          >
            WhatsApp
          </button>
          <button
            onClick={() => navigate('/telegram-scanner')}
            className="text-gray-300 hover:text-white transition-colors"
          >
            Telegram
          </button>
        </nav>
      </div>
    </motion.header>
  );
};

export default Header;