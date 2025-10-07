// client/src/components/ThreatCard.js
import React from 'react';
import { motion } from 'framer-motion';
import { FaExclamationTriangle, FaCheckCircle, FaInfoCircle } from 'react-icons/fa';

const ThreatCard = ({ threat }) => {
  const getIcon = () => {
    switch (threat.severity) {
      case 'HIGH': return <FaExclamationTriangle className="text-red-500" />;
      case 'MEDIUM': return <FaInfoCircle className="text-yellow-500" />;
      case 'LOW': return <FaCheckCircle className="text-green-500" />;
      default: return <FaInfoCircle className="text-gray-500" />;
    }
  };

  const getColor = () => {
    switch (threat.severity) {
      case 'HIGH': return 'border-red-500 bg-red-500/10';
      case 'MEDIUM': return 'border-yellow-500 bg-yellow-500/10';
      case 'LOW': return 'border-green-500 bg-green-500/10';
      default: return 'border-gray-500 bg-gray-500/10';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`p-4 rounded-lg border-2 ${getColor()}`}
    >
      <div className="flex items-start">
        <div className="mr-3 mt-1">{getIcon()}</div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-white font-semibold">{threat.category}</h4>
            <span className="text-sm text-gray-400">
              {threat.confidence}% confidence
            </span>
          </div>
          <p className="text-gray-300 text-sm mb-2">{threat.excerpt}</p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">
              Severity: {threat.severity}
            </span>
            <div className="flex gap-1">
              {threat.matches.map((match, idx) => (
                <span
                  key={idx}
                  className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-xs"
                >
                  {match}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ThreatCard;