import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { FaMoon, FaSun, FaHome } from 'react-icons/fa';

const Navbar = () => {
  const { dark, toggle } = useTheme();

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      className="glass sticky top-0 z-50 flex items-center justify-between px-6 py-4"
    >
      <Link to="/" className="flex items-center gap-2 text-white font-bold text-xl">
        <FaHome />
        Media Threat Scanner
      </Link>

      <div className="flex items-center gap-4">
        <button
          onClick={toggle}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
          aria-label="Toggle theme"
        >
          {dark ? <FaSun className="text-yellow-400" /> : <FaMoon className="text-blue-400" />}
        </button>
      </div>
    </motion.nav>
  );
};

export default Navbar;