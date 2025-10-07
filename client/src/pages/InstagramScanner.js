import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { FaUpload, FaInstagram, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import FilePreview from '../components/FilePreview';
import ScanResults from '../components/ScanResults';
import LoadingSpinner from '../components/LoadingSpinner';
import PageStats from '../components/PageStats';

/* ----- office-vibe background ----- */
const BGI_URL = 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?auto=format&fit=crop&w=2340&q=80';

const InstagramScanner = () => {
  const [file, setFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [bgLoaded, setBgLoaded] = useState(false);

  /* real-time stats */
  const stats = useMemo(() => {
    if (!results) return { totalMessages: 0, totalThreats: 0, highRisk: 0, mediumRisk: 0 };
    const res = results.results;
    const threats = res.filter((m) => m.analysis.threats.length);
    return {
      totalMessages: res.length,
      totalThreats: threats.length,
      highRisk: threats.filter((m) => m.analysis.riskLevel === 'HIGH').length,
      mediumRisk: threats.filter((m) => m.analysis.riskLevel === 'MEDIUM').length,
    };
  }, [results]);

  const onDrop = (acceptedFiles) => {
    const f = acceptedFiles[0];
    if (!f) return;
    setFile(f);
    setError('');
    parseFile(f);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/json': ['.json'], 'text/plain': ['.txt'] },
    maxFiles: 1,
  });

  const parseFile = async (f) => {
    try {
      const text = await f.text();
      let msgs = [];
      if (f.name.endsWith('.json')) {
        const data = JSON.parse(text);
        msgs = (data.messages || []).map((m) => ({
          timestamp: m.timestamp_ms || Date.now(),
          sender: m.sender_name || 'Unknown',
          content: m.content || '',
        }));
      } else {
        msgs = text.split('\n').map((l, i) => ({
          timestamp: Date.now() + i,
          sender: 'Unknown',
          content: l.trim(),
        })).filter((m) => m.content);
      }
      setMessages(msgs);
    } catch {
      setError('Invalid file format');
    }
  };

  const handleScan = async () => {
    if (!messages.length) return;
    setScanning(true);
    setError('');
    try {
      const { data } = await axios.post('http://localhost:5000/api/scan/instagram', { messages });
      setResults(data);
    } catch {
      setError('Scan failed');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="min-h-screen relative text-white">
      {/* background image with loader */}
      <img
        src={BGI_URL}
        alt=""
        onLoad={() => setBgLoaded(true)}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${bgLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
      <div className={`absolute inset-0 bg-black/60 transition-opacity duration-1000 ${bgLoaded ? 'opacity-100' : 'opacity-0'}`} />

      <div className="relative z-10 container mx-auto px-4 py-8">
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold mb-2 flex items-center justify-center">
            <FaInstagram className="mr-4 text-pink-500" />
            Instagram Scanner
          </h1>
          <p className="text-gray-300">Upload your Instagram export to analyze for suspicious activity</p>
        </motion.div>

        {/* real-time stats */}
        {results && <PageStats stats={stats} />}

        <div className="max-w-4xl mx-auto grid gap-6">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass rounded-xl p-8"
          >
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 ${
                isDragActive ? 'border-pink-500 bg-pink-500/20' : 'border-gray-400 hover:border-pink-400 hover:bg-white hover:bg-opacity-5'
              }`}
            >
              <input {...getInputProps()} />
              <FaUpload className="text-4xl text-pink-400 mx-auto mb-4" />
              {isDragActive ? (
                <p className="text-white">Drop the file here...</p>
              ) : (
                <div>
                  <p className="text-white mb-2">Drag & drop your Instagram export file here</p>
                  <p className="text-gray-400 text-sm">or click to browse (TXT, JSON)</p>
                </div>
              )}
            </div>
            {error && <p className="text-red-400 mt-4">{error}</p>}
          </motion.div>

          <AnimatePresence>
            {file && messages.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <FilePreview file={file} messages={messages} />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {messages.length > 0 && !results && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleScan}
                  disabled={scanning}
                  className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-8 py-4 rounded-lg font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center mx-auto"
                >
                  {scanning ? <LoadingSpinner /> : <><FaSearch className="mr-2" />Scan with AI</>}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {results && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <ScanResults results={results} platform="instagram" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default InstagramScanner;