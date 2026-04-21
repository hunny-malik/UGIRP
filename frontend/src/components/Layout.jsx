import { Link, Outlet } from 'react-router-dom';
import { Bot, Map, User, BarChart2, ShieldAlert, Activity, PieChart, Menu, Globe } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGlobal } from '../context/GlobalState';

function Layout() {
  const { t, language, setLanguage } = useGlobal();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [messages, setMessages] = useState([
     { sender: 'ai', text: "Hi! I'm your AI assistant. Tell me your grievance, and I'll predict its priority instantly!" }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleChatSubmit = (e) => {
    if (e.key === 'Enter' && inputVal.trim()) {
      const userText = inputVal.trim();
      setMessages(p => [...p, { sender: 'user', text: userText }]);
      setInputVal('');
      setIsTyping(true);

      setTimeout(() => {
         const lower = userText.toLowerCase();
         let reply = "I've analyzed your context. Would you like me to take you to the File Complaint page so we can formalize this?";
         
         if (lower.includes('flood') || lower.includes('urgent') || lower.includes('fire') || lower.includes('help')) {
            reply = "🚨 Critical keywords detected (HIGH Priority)! Please proceed to the 'File Complaint' tab immediately to alert the authorities.";
         } else if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
            reply = "Hello! I am the UGIRP AI. I help route civic issues directly to the exact right government department.";
         } else if (lower.includes('water') || lower.includes('electricity') || lower.includes('light') || lower.includes('road')) {
            reply = "I've classified your issue. It likely falls under Public Works or City Council as a Medium Priority. You can formally file it now!";
         }

         setMessages(p => [...p, { sender: 'ai', text: reply }]);
         setIsTyping(false);
      }, 1200);
    }
  };

  const navItems = [
    { name: t('Dashboard'), path: '/dashboard', icon: <Activity size={18} /> },
    { name: t('File Complaint'), path: '/file', icon: <ShieldAlert size={18} /> },
    { name: t('Track Issue'), path: '/track', icon: <Map size={18} /> },
    { name: t('Admin Portal'), path: '/admin', icon: <PieChart size={18} /> },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center">
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/10 shadow-lg px-6 py-4 flex justify-between items-center transition-all duration-300">
        <Link to="/" className="text-2xl font-bold flex items-center gap-2">
          <span className="bg-gradient-to-r from-orange-400 via-white to-green-500 bg-clip-text text-transparent">UGIRP</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          <button 
             onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
             className="px-4 py-1.5 rounded-full border border-white/20 flex items-center gap-2 hover:bg-white/10 transition text-sm font-bold bg-white/5"
          >
             <Globe size={16} /> {language === 'en' ? 'हिन्दी' : 'English'}
          </button>
          {navItems.map(item => (
            <Link key={item.path} to={item.path} className="flex items-center gap-2 hover:text-orange-400 transition-colors">
              {item.icon} {item.name}
            </Link>
          ))}
          <Link to="/profile" className="ml-4 p-2 rounded-full glass hover:bg-white/20 transition-colors">
            <User size={20} />
          </Link>
        </div>

        {/* Mobile Nav Toggle */}
        <button className="md:hidden p-2" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          <Menu size={24} />
        </button>
      </nav>

      {/* Mobile Nav Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-16 left-0 w-full z-40 glass-dark flex flex-col p-4 md:hidden"
          >
            <button 
               onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
               className="py-3 px-4 flex items-center gap-3 border-b border-white/10 hover:bg-white/10 font-bold"
            >
               <Globe size={18} /> {language === 'en' ? 'Switch to हिन्दी' : 'Switch to English'}
            </button>
            {navItems.map(item => (
              <Link 
                key={item.path} 
                to={item.path} 
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-3 px-4 flex items-center gap-3 border-b border-white/10 hover:bg-white/10"
              >
                {item.icon} {item.name}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="w-full max-w-7xl pt-24 pb-12 px-4 md:px-8 flex-1 flex flex-col">
        <Outlet />
      </main>

      {/* Floating AI Chat Widget */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="bg-black/80 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl w-80 h-96 mb-4 flex flex-col overflow-hidden text-sm"
            >
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 font-bold flex gap-2 items-center text-white">
                <Bot size={18} /> UGIRP AI Assistant
              </div>
              <div className="flex-1 p-4 overflow-y-auto space-y-3 flex flex-col">
                {messages.map((msg, i) => (
                   <div key={i} className={`p-3 rounded-lg max-w-[85%] text-gray-200 ${msg.sender === 'ai' ? 'bg-white/10 rounded-tl-none self-start' : 'bg-orange-600/80 rounded-tr-none self-end'}`}>
                     {msg.text}
                   </div>
                ))}
                {isTyping && (
                   <div className="bg-white/10 p-3 rounded-lg rounded-tl-none self-start max-w-[85%] text-gray-400 italic text-xs animate-pulse">
                     AI is thinking...
                   </div>
                )}
              </div>
              <div className="p-3 border-t border-white/10 bg-white/5">
                <input 
                   type="text" 
                   value={inputVal}
                   onChange={e => setInputVal(e.target.value)}
                   onKeyDown={handleChatSubmit}
                   placeholder="Type here and hit Enter..." 
                   className="w-full bg-transparent outline-none px-2 text-white" 
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="bg-gradient-to-r from-[#FF9933] to-orange-500 hover:scale-110 transition-transform p-4 rounded-full shadow-[0_0_20px_rgba(255,153,51,0.5)] text-white"
        >
          <Bot size={28} />
        </button>
      </div>

    </div>
  );
}

export default Layout;
