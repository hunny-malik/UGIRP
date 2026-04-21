import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, BarChart3, ChevronRight } from 'lucide-react';

function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] w-full text-center relative overflow-hidden">
      
      {/* Background Blobs for Parallax effect */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-orange-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-green-500/20 rounded-full blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-4xl z-10 space-y-6"
      >
        <div className="inline-block px-4 py-1.5 rounded-full glass border border-white/20 text-sm font-semibold mb-4 bg-white/5 uppercase tracking-widest tricolor-text">
          Govt of NCT Delhi
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
          Grievance Resolved in <br />
          <span className="tricolor-text">30 Seconds</span>
        </h1>
        
        <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mt-6">
          Experience the future of civic problem-solving. Powered by AI, 
          routed instantly, and resolved faster than ever before.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 pt-4">
          <Link to="/file">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-white text-black font-bold rounded-full flex items-center gap-2 shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:shadow-[0_0_40px_rgba(255,255,255,0.5)] transition-shadow"
            >
              File a Complaint <ChevronRight size={20} />
            </motion.button>
          </Link>
          <Link to="/track">
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 glass text-white font-bold rounded-full flex items-center gap-2 hover:bg-white/20 transition-colors"
            >
              Track Status
            </motion.button>
          </Link>
        </div>
      </motion.div>

      {/* Feature Cards */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-6xl mt-32 z-10"
      >
        <motion.div variants={itemVariants} className="glass p-8 rounded-3xl hover:bg-white/10 transition-colors group">
          <div className="w-14 h-14 bg-orange-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Zap className="text-orange-400" size={28} />
          </div>
          <h3 className="text-2xl font-bold mb-3">AI Priority ✨</h3>
          <p className="text-gray-400">Our NLP models instantly analyze urgency and auto-assign your ticket to the exact MCD/DJB official.</p>
        </motion.div>

        <motion.div variants={itemVariants} className="glass p-8 rounded-3xl hover:bg-white/10 transition-colors group">
          <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <ShieldCheck className="text-blue-400" size={28} />
          </div>
          <h3 className="text-2xl font-bold mb-3">Multi-Channel 📱</h3>
          <p className="text-gray-400">File via Web, WhatsApp, or Voice. Attach images, videos, or audio directly to your report.</p>
        </motion.div>

        <motion.div variants={itemVariants} className="glass p-8 rounded-3xl hover:bg-white/10 transition-colors group">
          <div className="w-14 h-14 bg-green-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <BarChart3 className="text-green-400" size={28} />
          </div>
          <h3 className="text-2xl font-bold mb-3">Live Tracking 🗺️</h3>
          <p className="text-gray-400">Watch the status update in real-time. View interactive maps of affected areas resolving around you.</p>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default Home;
