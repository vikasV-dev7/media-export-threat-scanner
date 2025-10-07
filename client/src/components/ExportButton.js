// client/src/components/ExportButton.js
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaDownload } from 'react-icons/fa';

const ExportButton = ({ onExport, format, color = 'blue' }) => {
  const [exporting, setExporting] = useState(false);

  const handleClick = async () => {
    setExporting(true);
    try {
      await onExport(format);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setExporting(false);
    }
  };

  const colorClasses = {
    blue: 'bg-blue-600 hover:bg-blue-700',
    green: 'bg-green-600 hover:bg-green-700',
    red: 'bg-red-600 hover:bg-red-700'
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      disabled={exporting}
      className={`${colorClasses[color]} text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center`}
    >
      <FaDownload className="mr-2" />
      {exporting ? 'Exporting...' : `${format.toUpperCase()}`}
    </motion.button>
  );
};

export default ExportButton;