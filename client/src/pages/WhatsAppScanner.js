import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { FaUpload, FaWhatsapp, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import { uploadFile } from '../utils/upload';
import FilePreview from '../components/FilePreview';
import ScanResults from '../components/ScanResults';
import LoadingSpinner from '../components/LoadingSpinner';
import PageStats from '../components/PageStats';

const BGI_URL = 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=2340&q=80';

const WhatsAppScanner = () => {
  const [file, setFile] = useState(null);
  const [serverPath, setServerPath] = useState('');
  const [messages, setMessages] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [bgLoaded, setBgLoaded] = useState(false);

  /* stats */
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

  /* ----- drop & upload ----- */
  const onDrop = async (acceptedFiles) => {
    const f = acceptedFiles[0];
    if (!f) return;
    setFile(f);
    setError('');
    try {
      const uploaded = await uploadFile(f);
      setServerPath(uploaded.path); // ← disk path
      parseFile(f); // still parse for preview
    } catch (e) {
      console.error('Upload failed', e);
      setError('Upload failed');
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/plain': ['.txt'] },
    maxFiles: 1,
  });

  /* ----- parse for preview only ----- */
  const parseFile = async (f) => {
    try {
      const text = await f.text();
      const lines = text.split('\n');
      const msgs = [];
      const regex = /\[(\d{1,2}\/\d{1,2}\/\d{2,4}, \d{1,2}:\d{2}:\d{2})\] ([^:]+): (.*)/;
      lines.forEach((l) => {
        const m = l.match(regex);
        if (m) msgs.push({ timestamp: new Date(m[1]).getTime(), sender: m[2].trim(), content: m[3].trim() });
      });
      setMessages(msgs);
    } catch (e) {
      console.error('Parse error:', e);
      setError('Invalid WhatsApp export format');
    }
  };

  /* ----- scan using server path ----- */
  const handleScan = async () => {
    if (!serverPath) return;
    setScanning(true);
    setError('');
    try {
      console.log('Scanning path:', serverPath);
      const { data } = await axios.post('/api/scan/whatsapp', { filePath: serverPath });
      console.log('Server response:', data);
      setResults(data);
    } catch (err) {
      console.error('Scan failed:', err.response?.data || err.message);
      setError(err.response?.data?.error || 'Scan failed');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="min-h-screen relative text-white">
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
            <FaWhatsapp className="mr-4 text-green-500" />
            WhatsApp Scanner
          </h1>
          <p className="text-gray-300">Upload your WhatsApp chat export (.txt) to analyze for threats</p>
        </motion.div>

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
                isDragActive ? 'border-green-500 bg-green-500/20' : 'border-gray-400 hover:border-green-400 hover:bg-white hover:bg-opacity-5'
              }`}
            >
              <input {...getInputProps()} />
              <FaUpload className="text-4xl text-green-400 mx-auto mb-4" />
              {isDragActive ? (
                <p className="text-white">Drop the file here...</p>
              ) : (
                <div>
                  <p className="text-white mb-2">Drag & drop your WhatsApp .txt export here</p>
                  <p className="text-gray-400 text-sm">or click to browse</p>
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
                  className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-lg font-semibold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center mx-auto"
                >
                  {scanning ? <LoadingSpinner /> : <><FaSearch className="mr-2" />Scan with AI</>}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {results && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <ScanResults results={results} platform="whatsapp" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppScanner;