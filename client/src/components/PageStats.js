import React from 'react';
import { motion } from 'framer-motion';
import { FaExclamationTriangle, FaEnvelope, FaChartPie } from 'react-icons/fa';

const PageStats = ({ stats }) => (
  <motion.div
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass rounded-xl p-4 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-white"
  >
    <div className="flex items-center gap-3">
      <FaEnvelope className="text-blue-300" />
      <div>
        <div className="text-2xl font-bold">{stats.totalMessages}</div>
        <div className="text-sm text-gray-300">Messages</div>
      </div>
    </div>
    <div className="flex items-center gap-3">
      <FaExclamationTriangle className="text-red-300" />
      <div>
        <div className="text-2xl font-bold">{stats.totalThreats}</div>
        <div className="text-sm text-gray-300">Threats</div>
      </div>
    </div>
    <div className="flex items-center gap-3">
      <FaChartPie className="text-yellow-300" />
      <div>
        <div className="text-2xl font-bold">{stats.highRisk}</div>
        <div className="text-sm text-gray-300">High Risk</div>
      </div>
    </div>
    <div className="flex items-center gap-3">
      <FaChartPie className="text-green-300" />
      <div>
        <div className="text-2xl font-bold">{stats.mediumRisk}</div>
        <div className="text-sm text-gray-300">Medium Risk</div>
      </div>
    </div>
  </motion.div>
);

export default PageStats;