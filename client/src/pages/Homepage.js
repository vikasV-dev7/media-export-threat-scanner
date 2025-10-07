import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaInstagram, FaWhatsapp, FaTelegramPlane, FaArrowDown, FaShieldAlt, FaChartLine, FaUserLock } from 'react-icons/fa';

const platforms = [
  {
    name: 'Instagram',
    icon: FaInstagram,
    gradient: 'from-pink-500 to-purple-600',
    desc: 'Analyze DMs & story interactions for threats.',
    path: '/instagram-scanner',
  },
  {
    name: 'WhatsApp',
    icon: FaWhatsapp,
    gradient: 'from-green-500 to-emerald-600',
    desc: 'Scan chat exports for drugs, money laundering, threats.',
    path: '/whatsapp-scanner',
  },
  {
    name: 'Telegram',
    icon: FaTelegramPlane,
    gradient: 'from-blue-500 to-cyan-600',
    desc: 'Monitor channels & private chats for security risks.',
    path: '/telegram-scanner',
  },
];

const features = [
  { icon: FaShieldAlt, title: 'AI-Powered Detection', copy: 'Advanced algorithms spot threats, coded language & illegal content.' },
  { icon: FaChartLine, title: 'Real-Time Statistics', copy: 'Live charts, keyword clouds & risk timelines as you scan.' },
  { icon: FaUserLock, title: 'Privacy First', copy: 'Everything runs in your browser – no data leaves your machine.' },
];

export default function Homepage() {
  const navigate = useNavigate();
  const [bgLoaded, setBgLoaded] = useState(false);

  /* ----- professional office background ----- */
  const BGI_URL = 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2340&q=80';

  const scrollToPlatforms = () => document.getElementById('platforms')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="min-h-screen relative text-white">
      {/* full-bleed background */}
      <img
        src={BGI_URL}
        alt=""
        onLoad={() => setBgLoaded(true)}
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${bgLoaded ? 'opacity-100' : 'opacity-0'}`}
      />
      <div className={`absolute inset-0 bg-gradient-to-br from-black/70 via-black/50 to-black/70 transition-opacity duration-1000 ${bgLoaded ? 'opacity-100' : 'opacity-0'}`} />

      {/* ===== HERO SECTION ===== */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 pt-24 pb-12 md:pt-32 md:pb-20">
        <motion.h1
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4"
        >
          Media Export{' '}
          <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">Threat Scanner</span>
        </motion.h1>

        <motion.p
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="max-w-3xl text-lg md:text-xl text-gray-300 mb-8"
        >
          Professional-grade AI analysis of Instagram, WhatsApp & Telegram exports.
          Detect drugs, money laundering, threats and illegal content in seconds.
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="flex gap-4"
        >
          <button
            onClick={scrollToPlatforms}
            className="px-8 py-3 rounded-lg font-semibold text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105 shadow-lg"
          >
            <FaArrowDown className="inline mr-2" />
            Scan Now
          </button>
          <button
            onClick={() => navigate('/about')}
            className="px-8 py-3 rounded-lg font-semibold text-lg border-2 border-white/30 hover:bg-white/10 transition-all"
          >
            Learn More
          </button>
        </motion.div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="relative z-10 py-16 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 text-center">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ y: 40, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.15 }}
              viewport={{ once: true }}
              className="glass rounded-xl p-6"
            >
              <div className="text-4xl mb-4 text-purple-400">{<f.icon />}</div>
              <h3 className="text-xl font-bold mb-2">{f.title}</h3>
              <p className="text-gray-300">{f.copy}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ===== PLATFORMS ===== */}
      <section id="platforms" className="relative z-10 py-16 px-6">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="max-w-6xl mx-auto"
        >
          <h2 className="text-4xl font-bold text-center mb-10">Choose Platform</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {platforms.map((p, i) => (
              <motion.div
                key={p.name}
                initial={{ y: 60, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ delay: i * 0.15 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05, y: -8 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(p.path)}
                className="cursor-pointer group"
              >
                <div
                  className={`relative overflow-hidden rounded-2xl shadow-2xl bg-gradient-to-br ${p.gradient} p-8 h-full flex flex-col justify-between`}>
                  <div className="relative z-10">
                    <p.icon className="text-5xl mb-4" />
                    <h3 className="text-2xl font-bold mb-2">{p.name}</h3>
                    <p className="text-white/80 mb-6">{p.desc}</p>
                  </div>
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-semibold">Scan Now →</span>
                    <div className="w-10 h-10 rounded-full bg-white/20 grid place-items-center group-hover:bg-white/30 transition">
                      <FaArrowDown className="text-sm" />
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition rounded-2xl" />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ===== FOOTER CTA ===== */}
      <section className="relative z-10 py-12 px-6 text-center">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto"
        >
          <h3 className="text-3xl font-bold mb-4">Ready to uncover threats?</h3>
          <p className="text-gray-300 mb-6">Pick a platform above and get instant, AI-powered insights.</p>
          <button
            onClick={scrollToPlatforms}
            className="px-8 py-3 rounded-lg font-semibold text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105 shadow-lg"
          >
            Get Started
          </button>
        </motion.div>
      </section>
    </div>
  );
}