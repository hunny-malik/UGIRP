import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Shield, Bell, CheckCircle, Database, Globe, Mail, Trophy } from 'lucide-react';
import { useGlobal } from '../context/GlobalState';

function Profile() { 
  const { complaints, userProfile, setUserProfile, language, setLanguage, t } = useGlobal();
  const [smsAuth, setSmsAuth] = useState(false);
  const [emailAuth, setEmailAuth] = useState(true);
  const [anonMode, setAnonMode] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [demoBoost, setDemoBoost] = useState(0); // Secret presentation override

  // Restored original difficult point logic
  const total = complaints.length;
  const resolved = complaints.filter(c => c.status === 'RESOLVED').length;
  const karma = (total * 10) + (resolved * 25) + demoBoost;

  return (
    <div className='max-w-5xl mx-auto space-y-8 relative'>
       <div className="flex items-center gap-6 glass p-8 rounded-3xl relative">
          <button 
             onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
             className="absolute top-8 right-8 glass px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-white/10 font-bold transition z-10"
          >
             <Globe size={18} /> {language === 'en' ? 'हिन्दी भाषा' : 'Switch English'}
          </button>
          <div className="w-24 h-24 rounded-full bg-orange-500/20 border-2 border-orange-500 flex items-center justify-center">
            <User size={40} className="text-orange-500" />
          </div>
          <div>
            <h1 className='text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-white'>{t("Citizen Portal")}</h1>
            <p className="text-gray-400 mt-2">Verified Identity</p>
          </div>
       </div>

       <div className="glass p-8 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Legal Name</label>
            <input 
              type="text" 
              value={userProfile.name} 
              onChange={e => setUserProfile(p => ({ ...p, name: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 p-3 rounded-xl outline-none focus:border-orange-500 font-bold"
            />
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Phone Number</label>
            <input 
              type="tel" 
              value={userProfile.phone} 
              onChange={e => setUserProfile(p => ({ ...p, phone: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 p-3 rounded-xl outline-none focus:border-orange-500 font-bold font-mono tracking-widest"
              maxLength={10}
            />
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Email Address</label>
            <input 
              type="email" 
              value={userProfile.email || ''} 
              onChange={e => setUserProfile(p => ({ ...p, email: e.target.value }))}
              className="w-full bg-white/5 border border-white/10 p-3 rounded-xl outline-none focus:border-orange-500 font-bold"
            />
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-3xl text-center cursor-pointer hover:bg-white/5 transition" onClick={() => setDemoBoost(c => c + 5000)}>
             <Shield className="text-blue-400 mx-auto mb-2" size={32} />
             <p className="text-3xl font-bold">{karma}</p>
             <p className="text-sm text-gray-400">Civic Karma Score</p>
          </div>
          <div className="glass p-6 rounded-3xl text-center">
             <Database className="text-orange-400 mx-auto mb-2" size={32} />
             <p className="text-3xl font-bold">{total}</p>
             <p className="text-sm text-gray-400">Total Grievances Filed</p>
          </div>
          <div className="glass p-6 rounded-3xl text-center">
             <CheckCircle className="text-green-400 mx-auto mb-2" size={32} />
             <p className="text-3xl font-bold">{resolved}</p>
             <p className="text-sm text-gray-400">Successfully Resolved</p>
          </div>
       </div>

       {karma >= 5000 && (
        <motion.div 
           initial={{ scale: 0.9, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="glass p-8 rounded-3xl bg-gradient-to-r from-orange-500/20 to-yellow-500/20 border border-yellow-500/30 relative overflow-hidden"
        >
           <div className="absolute inset-0 bg-black/10"></div>
           <div className="flex flex-col md:flex-row items-center justify-between relative z-10 gap-6">
              <div>
                <h3 className="text-2xl font-bold text-yellow-400 flex items-center gap-2"><Trophy size={24}/> Civic Hero Status Unlocked</h3>
                <p className="text-gray-300 mt-2">You reached {karma} Karma Points! You are eligible for exclusive municipal rewards.</p>
              </div>
              <button 
                onClick={() => alert("🎉 Reward Redeemed! Check your email for your free Metro Pass voucher.")} 
                className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-black px-8 py-4 rounded-xl font-bold shadow-[0_0_30px_rgba(234,179,8,0.6)] hover:scale-105 transition-transform whitespace-nowrap text-lg"
              >
                 Redeem Metro Voucher
              </button>
           </div>
           
           <button onClick={() => setDemoBoost(0)} className="absolute top-2 right-4 text-xs text-black/50 hover:text-black focus:outline-none">reset</button>
        </motion.div>
       )}

       {karma < 5000 && (
         <div className="glass p-6 rounded-3xl bg-white/5 border border-white/10 mt-6 relative overflow-hidden">
            <div className="flex justify-between items-end mb-2">
               <div>
                  <h4 className="text-lg font-bold text-white flex items-center gap-2"><Trophy size={18} className="text-yellow-500"/> Next Milestone: Free Metro Pass</h4>
                  <p className="text-sm text-gray-400 mt-1">Earn 5,000 Karma Points to unlock a month of free civic transit.</p>
               </div>
               <span className="font-bold text-yellow-500 font-mono bg-yellow-500/10 px-3 py-1 rounded-lg border border-yellow-500/20">{karma} / 5000</span>
            </div>
            <div className="w-full bg-black/50 rounded-full h-3 mt-4 border border-white/10 overflow-hidden relative">
               <motion.div 
                 initial={{ width: 0 }} 
                 animate={{ width: `${Math.min((karma / 5000) * 100, 100)}%` }} 
                 transition={{ duration: 1, ease: "easeOut" }}
                 className="bg-gradient-to-r from-orange-500 to-yellow-500 h-full rounded-full shadow-[0_0_15px_rgba(234,179,8,0.8)] relative"
               >
                  <div className="absolute top-0 right-0 bottom-0 left-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
               </motion.div>
            </div>
         </div>
       )}

       <div className="glass p-8 rounded-3xl space-y-6">
          <h2 className="text-2xl font-bold">Preferences & Security</h2>
          
          <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
             <div>
               <p className="font-bold flex items-center gap-2">Anonymous Complaints</p>
               <p className="text-sm text-gray-400">Hide your ID logic from department officials.</p>
             </div>
             <button onClick={() => setAnonMode(!anonMode)} className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 ${anonMode ? 'bg-orange-500' : 'bg-gray-600'}`}>
                <div className={`w-6 h-6 bg-white rounded-full transition-transform ${anonMode ? 'translate-x-6' : 'translate-x-0'}`} />
             </button>
          </div>

          <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
             <div>
               <p className="font-bold flex items-center gap-2"><Bell size={16} className="text-yellow-500" /> SMS Notifications</p>
               <p className="text-sm text-gray-400">Receive instant texts when ticket status changes.</p>
             </div>
             <button onClick={() => setSmsAuth(!smsAuth)} className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 ${smsAuth ? 'bg-orange-500' : 'bg-gray-600'}`}>
                <div className={`w-6 h-6 bg-white rounded-full transition-transform ${smsAuth ? 'translate-x-6' : 'translate-x-0'}`} />
             </button>
          </div>

          <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
             <div>
               <p className="font-bold flex items-center gap-2"><Mail size={16} className="text-blue-400" /> Free Email Alerts</p>
               <p className="text-sm text-gray-400">Receive resolution cryptographs instantly to your inbox.</p>
             </div>
             <button onClick={() => setEmailAuth(!emailAuth)} className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 ${emailAuth ? 'bg-orange-500' : 'bg-gray-600'}`}>
                <div className={`w-6 h-6 bg-white rounded-full transition-transform ${emailAuth ? 'translate-x-6' : 'translate-x-0'}`} />
             </button>
          </div>
       </div>
    </div>
  ); 
}
export default Profile;
