// client/src/components/FilePreview.js
import React from 'react';
import { motion } from 'framer-motion';
import { FaFile, FaUser, FaCalendar } from 'react-icons/fa';

const FilePreview = ({ file, messages }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl p-6"
    >
      <div className="flex items-center mb-4">
        <FaFile className="text-blue-400 mr-3" />
        <h3 className="text-xl font-semibold text-white">File Preview</h3>
      </div>

      <div className="mb-4">
        <p className="text-gray-300">
          <span className="font-semibold">File:</span> {file.name}
        </p>
        <p className="text-gray-300">
          <span className="font-semibold">Messages:</span> {messages.length}
        </p>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto">
        {messages.slice(0, 10).map((msg, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/5 rounded-lg p-4"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <FaUser className="text-gray-400 mr-2" />
                <span className="text-white font-medium">{msg.sender}</span>
              </div>
              <div className="flex items-center text-gray-400 text-sm">
                <FaCalendar className="mr-1" />
                {new Date(msg.timestamp * 1000).toLocaleDateString()}
              </div>
            </div>
            <p className="text-gray-300 text-sm">{msg.content}</p>
          </motion.div>
        ))}
        
        {messages.length > 10 && (
          <p className="text-gray-400 text-center text-sm">
            ... and {messages.length - 10} more messages
          </p>
        )}
      </div>
    </motion.div>
  );
};

export default FilePreview;