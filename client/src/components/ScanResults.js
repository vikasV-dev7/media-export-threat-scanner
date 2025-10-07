import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FaExclamationTriangle, FaFilePdf, FaFileCsv } from 'react-icons/fa';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { jsPDF } from 'jspdf';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  TimeScale,
} from 'chart.js';
import 'chartjs-adapter-date-fns';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, TimeScale);

const ScanResults = ({ results = {}, platform = 'platform' }) => {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');

  /* ---------- derived data ---------- */
  const threatMsgs = useMemo(() => (results.results || []).filter((m) => m?.analysis?.threats && m.analysis.threats.length > 0), [results]);
  const filtered = useMemo(() => {
    return threatMsgs.filter((m) => {
      const matchesSearch = (m.content || '').toLowerCase().includes(search.toLowerCase());
      const matchesSeverity = severityFilter === 'ALL' || m.analysis?.riskLevel === severityFilter;
      return matchesSearch && matchesSeverity;
    });
  }, [threatMsgs, search, severityFilter]);

  const safeTimestamp = (ts) => {
    if (!ts) return Date.now();
    return ts < 1e12 ? ts * 1000 : ts;
  };

  const timeline = useMemo(() => {
    const map = {};
    threatMsgs.forEach((m) => {
      const day = new Date(safeTimestamp(m.timestamp)).toISOString().slice(0, 10);
      map[day] = (map[day] || 0) + 1;
    });
    return Object.entries(map).map(([date, count]) => ({ x: date, y: count }));
  }, [threatMsgs]);

  const severityCounts = useMemo(() => {
    const sc = { HIGH: 0, MEDIUM: 0, LOW: 0 };
    threatMsgs.forEach((m) => {
      const r = m.analysis?.riskLevel || 'LOW';
      sc[r] = (sc[r] || 0) + 1;
    });
    return sc;
  }, [threatMsgs]);

  const wordCounts = useMemo(() => {
    const words = {};
    threatMsgs.forEach((m) =>
      (m.analysis.threats || []).forEach((t) =>
        (t.matches || []).forEach((w) => {
          words[w] = (words[w] || 0) + 1;
        })
      )
    );
    return Object.entries(words).map(([text, value]) => ({ text, value }));
  }, [threatMsgs]);

  /* ---------- charts config ---------- */
  const timelineData = {
    datasets: [
      {
        label: 'Threat messages per day',
        data: timeline,
        borderColor: '#9333ea',
        backgroundColor: 'rgba(147, 51, 234, 0.2)',
        tension: 0.3,
      },
    ],
  };

  const barData = {
    labels: ['HIGH', 'MEDIUM', 'LOW'],
    datasets: [
      {
        label: 'Count',
        data: [severityCounts.HIGH, severityCounts.MEDIUM, severityCounts.LOW],
        backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
      },
    ],
  };

  const pieData = {
    labels: ['HIGH', 'MEDIUM', 'LOW'],
    datasets: [
      {
        data: [severityCounts.HIGH, severityCounts.MEDIUM, severityCounts.LOW],
        backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
      },
    ],
  };

  /* ---------- export ---------- */
  const exportCSV = () => {
    const rows = filtered.map((m) => ({
      timestamp: new Date(safeTimestamp(m.timestamp)).toISOString(),
      sender: m.sender,
      content: m.content,
      riskLevel: m.analysis?.riskLevel,
    }));
    if (rows.length === 0) return;
    const header = Object.keys(rows[0]).join(',');
    const body = rows.map((r) => Object.values(r).map((v) => `"${v}"`).join(',')).join('\n');
    const csv = header + '\n' + body;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${platform}-threats.csv`;
    link.click();
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text(`${platform} Threat Report`, 14, 22);
    doc.setFontSize(10);
    let y = 40;
    filtered.forEach((m, i) => {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(
        `${new Date(safeTimestamp(m.timestamp)).toLocaleString()} | ${m.sender} | ${m.analysis?.riskLevel || 'N/A'} | ${((m.content || '') + '').slice(0, 60)}...`,
        14,
        y
      );
      y += 6;
    });
    doc.save(`${platform}-threats.pdf`);
  };

  /* ---------- Word-cloud (inline fallback) ---------- */
  const WordCloudInline = ({ words = [], options = { fontSizes: [12, 36] } }) => {
    const [minSize, maxSize] = options.fontSizes || [12, 36];
    const vals = words.map((w) => w.value);
    const min = Math.min(...vals, 1);
    const max = Math.max(...vals, 1);

    const sizeFor = (v) => {
      if (max === min) return (minSize + maxSize) / 2;
      return minSize + ((v - min) / (max - min)) * (maxSize - minSize);
    };

    return (
      <div className="flex flex-wrap gap-3 items-center">
        {words.map((w, i) => (
          <span
            key={i}
            style={{ fontSize: `${sizeFor(w.value)}px` }}
            className="inline-block text-white/90"
            title={`${w.text} (${w.value})`}
          >
            {w.text}
          </span>
        ))}
      </div>
    );
  };

  /* ---------- render ---------- */
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-2xl"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-2xl font-bold text-white flex items-center">
          <FaExclamationTriangle className="mr-2 text-purple-400" />
          Scan Results
        </h3>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded flex items-center gap-2">
            <FaFileCsv /> CSV
          </button>
          <button onClick={exportPDF} className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded flex items-center gap-2">
            <FaFilePdf /> PDF
          </button>
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Messages', value: results.totalMessages || 0 },
          { label: 'Threat Messages', value: threatMsgs.length },
          { label: 'High Risk', value: severityCounts.HIGH },
          { label: 'Medium Risk', value: severityCounts.MEDIUM },
        ].map((k) => (
          <div key={k.label} className="glass rounded-lg p-4">
            <div className="text-2xl font-bold text-white">{k.value}</div>
            <div className="text-gray-300 text-sm">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="glass rounded-lg p-4">
          <h4 className="text-white font-semibold mb-2">Timeline (threats/day)</h4>
          <Line data={timelineData} options={{ scales: { x: { type: 'time' } } }} />
        </div>
        <div className="glass rounded-lg p-4">
          <h4 className="text-white font-semibold mb-2">Severity Bar</h4>
          <Bar data={barData} />
        </div>
        <div className="glass rounded-lg p-4">
          <h4 className="text-white font-semibold mb-2">Severity Pie</h4>
          <Pie data={pieData} />
        </div>
        <div className="glass rounded-lg p-4">
          <h4 className="text-white font-semibold mb-2">Keyword Cloud</h4>
          {wordCounts.length > 0 ? (
            <div className="h-64 overflow-auto">
              <WordCloudInline words={wordCounts} options={{ fontSizes: [14, 40] }} />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-300">No suspicious keywords found</div>
          )}
        </div>
      </div>

      {/* Search / Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search messages..."
          className="flex-1 px-4 py-2 rounded-lg bg-white/10 text-white placeholder-gray-400 border border-gray-600 focus:outline-none focus:border-purple-400"
        />
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="px-4 py-2 rounded-lg bg-white/10 text-white border border-gray-600 focus:outline-none focus:border-purple-400"
        >
          <option value="ALL">All severities</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
      </div>

      {/* Messages list */}
      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {filtered.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className={`p-4 rounded-lg border ${
              msg.analysis?.riskLevel === 'HIGH'
                ? 'border-red-500 bg-red-500/20'
                : msg.analysis?.riskLevel === 'MEDIUM'
                ? 'border-yellow-500 bg-yellow-500/20'
                : 'border-green-500 bg-green-500/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-white">{msg.sender || 'Unknown'}</span>
              <span className="text-xs text-gray-400">{new Date(safeTimestamp(msg.timestamp)).toLocaleString()}</span>
            </div>
            <p className="text-gray-200 mb-2">{msg.content}</p>
            <div className="flex flex-wrap gap-2">
              {(msg.analysis?.threats || []).map((t, idx) => (
                <span key={idx} className="px-2 py-1 bg-black/20 text-white rounded text-xs">
                  {t.category} ({Math.round((t.confidence || 0) * 100)}%)
                </span>
              ))}
            </div>
            {msg.analysis?.excerpt ? <div className="text-sm text-gray-300 mt-2">{msg.analysis.excerpt}</div> : null}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default ScanResults;