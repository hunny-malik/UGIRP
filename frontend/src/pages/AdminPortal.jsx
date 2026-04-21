import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, AlertOctagon, Filter, X, Camera, CheckCircle, Search } from 'lucide-react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useGlobal } from '../context/GlobalState';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function AdminPortal() {
  const { complaints, updateComplaint, userProfile } = useGlobal(); // Access email
  const [isLogged, setIsLogged] = useState(false);
  const [adminRole, setAdminRole] = useState(null);
  const [selectedDept, setSelectedDept] = useState('Global Admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const [activeUpdateModal, setActiveUpdateModal] = useState(null);
  const [updateImage, setUpdateImage] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const handleLogin = (e) => {
    e.preventDefault();
    if (selectedDept === 'Global Admin' && password === 'admin123') {
       setAdminRole('Global Admin'); setIsLogged(true);
    } else if (selectedDept === 'Water Dept' && password === 'water123') {
       setAdminRole('Water Dept'); setIsLogged(true);
    } else if (selectedDept === 'Public Works' && password === 'mcd123') {
       setAdminRole('Public Works'); setIsLogged(true);
    } else if (selectedDept === 'Energy Grid' && password === 'energy123') {
       setAdminRole('Energy Grid'); setIsLogged(true);
    } else if (selectedDept === 'City Council' && password === 'council123') {
       setAdminRole('City Council'); setIsLogged(true);
    } else if (selectedDept === 'Law Enforcement' && password === 'police123') {
       setAdminRole('Law Enforcement'); setIsLogged(true);
    } else if (selectedDept === 'Fire Brigade' && password === 'fire123') {
       setAdminRole('Fire Brigade'); setIsLogged(true);
    } else if (selectedDept === 'Health & Sanitation' && password === 'health123') {
       setAdminRole('Health & Sanitation'); setIsLogged(true);
    } else {
       setError('Invalid secure clearance key for ' + selectedDept);
    }
  };

  const handleImageUpload = (e) => {
     const file = e.target.files[0];
     if (file) {
       const reader = new FileReader();
       reader.onloadend = () => setUpdateImage(reader.result);
       reader.readAsDataURL(file);
     }
  };

  const submitUpdate = async () => {
    if (adminRole !== 'Global Admin') {
        if (!updateImage) return;
        updateComplaint(activeUpdateModal.id, {
          status: 'PENDING_ADMIN_APPROVAL',
          resolved_image: updateImage
        });
        setActiveUpdateModal(null);
        setUpdateImage(null);
        setToastMsg(`Proof uploaded. Awaiting Global Admin verification.`);
        setTimeout(() => setToastMsg(''), 4000);
    } else {
        // Global Admin Approving the Department's Proof
        if (userProfile.email) {
          setToastMsg(`⏳ Dispatching real SMTP email to ${userProfile.email}...`);
          try {
             // In local env, backend is on 3001. In prod, Vercel routes /api dynamically
             const baseUrl = window.location.hostname === 'localhost' ? 'http://localhost:3001' : '';
             await fetch(`${baseUrl}/api/send-email`, {
               method: 'POST',
               headers: { 'Content-Type': 'application/json' },
               body: JSON.stringify({ 
                 to: userProfile.email,
                 ticketId: activeUpdateModal.id,
                 department: activeUpdateModal.department
               })
             });
             setToastMsg(`✅ Actual Email Dispatched to ${userProfile.email}! Protocol pushed to PENDING_REVIEW.`);
          } catch(e) {
             setToastMsg(`❌ Real Email failed. Check backend config.`);
          }
        } else {
          setToastMsg(`✅ Protocol pushed to PENDING_REVIEW! (No email configured)`);
        }
        
        updateComplaint(activeUpdateModal.id, {
          status: 'PENDING_REVIEW'
        });
        setActiveUpdateModal(null);
        setUpdateImage(null);
        setTimeout(() => setToastMsg(''), 6000);
    }
  };

  if (!isLogged) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] w-full">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-dark p-10 rounded-3xl w-full max-w-md text-center">
          <ShieldCheck size={60} className="mx-auto text-orange-500 mb-6 drop-shadow-[0_0_20px_rgba(255,153,51,0.5)]" />
          <h2 className="text-3xl font-bold mb-8">Admin Access</h2>
          <form onSubmit={handleLogin}>
            <select
               value={selectedDept}
               onChange={e => setSelectedDept(e.target.value)}
               className="w-full bg-white/10 p-4 rounded-xl mb-4 outline-none font-bold text-lg text-center appearance-none cursor-pointer hover:bg-white/20 transition-all border border-transparent focus:border-orange-500"
            >
               <option className="text-black" value="Global Admin">Global Administrator</option>
               <option className="text-black" value="Water Dept">Water Department</option>
               <option className="text-black" value="Public Works">Public Works (MCD)</option>
               <option className="text-black" value="Energy Grid">Energy Grid</option>
               <option className="text-black" value="City Council">City Council</option>
               <option className="text-black" value="Law Enforcement">Law Enforcement</option>
               <option className="text-black" value="Fire Brigade">Fire Brigade</option>
               <option className="text-black" value="Health & Sanitation">Health & Sanitation</option>
            </select>
            <input 
              type="password" 
              placeholder="Secure Clearance Key" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-white/10 p-4 rounded-xl mb-4 outline-none text-center tracking-widest font-mono focus:ring-2 focus:ring-orange-500" 
            />
            {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
            <button type="submit" className="w-full bg-gradient-to-r from-orange-500 to-green-600 text-white font-bold py-4 rounded-xl hover:brightness-110 shadow-[0_0_20px_rgba(255,153,51,0.3)]">
              Secure Login
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 relative">
      <AnimatePresence>
        {toastMsg && (
          <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -50, opacity: 0 }} className="fixed top-24 right-8 z-[200] bg-green-500 text-white px-6 py-3 rounded-xl shadow-2xl font-bold flex items-center gap-2">
             <CheckCircle size={20} /> {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex justify-between items-center bg-white/5 border border-white/10 p-6 rounded-3xl backdrop-blur-md mb-8">
        <div>
           <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-green-500">Global Command Center</h1>
           <p className="text-gray-400 mt-1">Live Global Incident Array <span className="ml-2 font-bold text-white bg-blue-500/20 px-2 py-1 rounded">Role: {adminRole}</span></p>
        </div>
        <div className="flex gap-4">
           <div className="bg-red-500/20 border border-red-500/50 px-4 py-2 rounded-xl text-red-500 flex items-center gap-2 font-bold hidden md:flex">
             <AlertOctagon size={18} /> {complaints.filter(c => c.priority.includes('HIGH') && c.status !== 'RESOLVED').length}
           </div>
           <button onClick={() => { setIsLogged(false); setAdminRole(null); setPassword(''); }} className="bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2 rounded-xl text-white flex items-center gap-2 font-bold transition">
             Logout
           </button>
        </div>
      </div>

      <div className="glass-dark p-6 rounded-3xl min-h-[500px]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">Active SLA Monitor</h2>
          <div className="flex gap-4">
             <input 
               type="text" 
               placeholder="Search ID, Name, or Phone..." 
               value={searchTerm} 
               onChange={e => setSearchTerm(e.target.value)} 
               className="bg-white/5 border border-white/10 px-4 py-2 rounded-xl outline-none focus:border-orange-500 text-sm w-64 text-white" 
             />
             <button onClick={() => {
                const filters = ['ALL', 'PENDING', 'IN PROGRESS', 'PENDING_ADMIN_APPROVAL', 'PENDING_REVIEW', 'RESOLVED', 'REJECTED'];
                setStatusFilter(filters[(filters.indexOf(statusFilter) + 1) % filters.length]);
             }} className="glass px-3 py-1 flex items-center gap-2 text-sm whitespace-nowrap">
                <Filter size={14}/> {statusFilter === 'ALL' ? 'Filter status: ALL' : statusFilter}
             </button>
          </div>
        </div>
        
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 uppercase text-xs tracking-wider">
                <th className="pb-3 pl-2">ID</th>
                <th className="pb-3">Grievance</th>
                <th className="pb-3">Origin Images</th>
                <th className="pb-3">Citizen Data</th>
                <th className="pb-3">Assignee</th>
                <th className="pb-3">Priority / Status</th>
                <th className="pb-3">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {complaints.filter(c => 
                 (adminRole === 'Global Admin' || c.department === adminRole) &&
                 (statusFilter === 'ALL' || c.status === statusFilter) &&
                 (
                   c.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
                   (c.reporter_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
                   (c.reporter_phone || '').includes(searchTerm)
                 )
              ).map((c, i) => (
                <tr key={i} onClick={() => setActiveUpdateModal(c)} className="border-b border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                  <td className="py-3 pl-2 font-mono text-gray-400">{c.id}</td>
                  <td className="py-3 font-medium text-white max-w-[200px]">
                    <span className="truncate block" title={c.description}>{c.description}</span>
                  </td>
                  <td className="py-3">
                    {c.image ? <img src={c.image} alt="Reported" className="h-10 w-10 object-cover rounded shadow border border-white/20"/> : <span className="text-xs text-gray-600">N/A</span>}
                  </td>
                  <td className="py-3">
                     <p className="text-sm font-bold text-white">{c.reporter_name || 'Anonymous'}</p>
                     <p className="text-xs text-gray-400 font-mono">{c.reporter_phone || 'N/A'}</p>
                  </td>
                  <td className="py-3">
                     <span className="bg-white/10 px-2 py-1 rounded-md text-xs">{c.department || 'Unassigned'}</span>
                  </td>
                  <td className="py-3">
                     <p className={`font-bold ${c.priority.includes('HIGH') ? 'text-red-400' : 'text-yellow-400'}`}>{c.priority}</p>
                     <p className="text-xs text-gray-400">{c.status}</p>
                  </td>
                  <td className="py-3">
                    <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1">
                      <Search size={14}/> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Unified Incident Inspector Modal */}
      {/* Cinematic Incident Inspector Modal */}
      <AnimatePresence>
        {activeUpdateModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md overflow-y-auto p-4 lg:p-12 custom-scrollbar"
          >
             <div className="min-h-screen flex items-center justify-center">
             <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="glass-dark border border-white/20 p-8 rounded-3xl w-full max-w-6xl relative shadow-[0_0_50px_rgba(249,115,22,0.1)] my-8">
                
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h3 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-white">Incident Inspector</h3>
                    <p className="text-orange-400 font-mono tracking-widest mt-1">TICKET: {activeUpdateModal.id}</p>
                  </div>
                  <button onClick={() => {setActiveUpdateModal(null); setUpdateImage(null);}} className="text-gray-400 hover:text-white bg-white/10 p-3 rounded-full hover:bg-orange-500 transition"><X size={24}/></button>
                </div>
                
                {/* Full-width Map Banner */}
                <div className="w-full h-[400px] rounded-3xl overflow-hidden glass border border-white/10 relative mb-8 shadow-inner shadow-black/50">
                  <MapContainer 
                    center={[activeUpdateModal.location.lat, activeUpdateModal.location.lng]} 
                    zoom={15} 
                    style={{ height: '100%', width: '100%', filter: 'invert(90%) hue-rotate(180deg)' }}
                    className="absolute inset-0 z-10 custom-leaflet-map"
                  >
                    <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                    <Marker position={[activeUpdateModal.location.lat, activeUpdateModal.location.lng]} />
                  </MapContainer>
                  <div className="absolute top-4 left-4 bg-black/80 px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-full backdrop-blur-md text-blue-400 border border-blue-500/20 z-20">Live Incident GPS</div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                   {/* Left Col: Details & Photo */}
                   <div className="space-y-6">
                     <div className="glass p-6 rounded-3xl flex justify-between items-center bg-white/5 border border-white/10">
                        <div>
                          <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">Reporter Protocol</p>
                          <p className="text-xl font-bold">{activeUpdateModal.reporter_name || 'Anonymous'}</p>
                          <p className="text-sm font-mono text-gray-400 mt-1">{activeUpdateModal.reporter_phone || 'Data Missing'}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">AI Assessed Priority</p>
                          <p className={`font-bold text-2xl ${activeUpdateModal.priority.includes('HIGH') ? 'text-red-500' : 'text-yellow-500'}`}>{activeUpdateModal.priority}</p>
                        </div>
                     </div>
                     
                     <div className="glass p-6 rounded-3xl bg-white/5 border border-white/10">
                       <p className="text-lg font-medium leading-relaxed">{activeUpdateModal.description}</p>
                     </div>
                     
                     <div className="w-full h-80 rounded-3xl overflow-hidden glass border border-white/10 relative">
                        {activeUpdateModal.image ? (
                          <img src={activeUpdateModal.image} className="w-full h-full object-cover" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-gray-500">No Target Imagery Received</div>
                        )}
                        <div className="absolute top-4 left-4 bg-black/80 px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-full backdrop-blur-md text-orange-400 border border-orange-500/20 shadow-lg">Origin Scan</div>
                     </div>
                   </div>

                   {/* Right Col: Resolution Controls */}
                   <div className="glass p-8 rounded-3xl bg-white/5 border border-white/10 flex flex-col h-full">
                      <h4 className="font-bold mb-6 uppercase tracking-widest text-sm text-gray-400 border-b border-white/10 pb-4">Resolution Protocol Controls</h4>
                        
                      <div className="space-y-6 flex-1">
                        <div>
                          <p className="text-sm font-bold text-gray-300 mb-2">Dispatcher Assignment</p>
                          {adminRole !== 'Global Admin' ? (
                             <span className="bg-green-500/10 text-green-400 px-4 py-4 rounded-xl block font-bold border border-green-500/20 text-center text-lg">Assigned to: {activeUpdateModal.department}</span>
                          ) : activeUpdateModal.status === 'RESOLVED' || activeUpdateModal.status === 'PENDING_REVIEW' || activeUpdateModal.status === 'PENDING_ADMIN_APPROVAL' ? (
                             <span className="bg-green-500/10 text-green-400 px-4 py-4 rounded-xl block font-bold border border-green-500/20 text-center text-lg">Assigned: {activeUpdateModal.department}</span>
                          ) : (
                            <select 
                              className="w-full bg-black/50 border border-white/20 hover:border-orange-500/50 outline-none p-4 rounded-xl text-white transition-colors cursor-pointer text-lg" 
                              value={activeUpdateModal.department || ''}
                              onChange={(e) => {
                                updateComplaint(activeUpdateModal.id, { department: e.target.value, status: 'IN PROGRESS' });
                                setActiveUpdateModal({...activeUpdateModal, department: e.target.value, status: 'IN PROGRESS'});
                              }}
                            >
                              <option value="" disabled>Select Vanguard Team...</option>
                              <option value="Public Works">Public Works</option>
                              <option value="Water Dept">Water Dept</option>
                              <option value="Energy Grid">Energy Grid</option>
                              <option value="City Council">City Council</option>
                              <option value="Law Enforcement">Law Enforcement</option>
                              <option value="Fire Brigade">Fire Brigade</option>
                              <option value="Health & Sanitation">Health & Sanitation</option>
                            </select>
                          )}
                        </div>
                        
                        <div>
                          <p className="text-sm font-bold text-gray-300 mb-2 mt-4">Resolution Cryptograph</p>
                          {activeUpdateModal.status === 'PENDING' ? (
                             <div className="bg-white/5 text-gray-500 py-8 rounded-xl font-bold text-center border border-white/5 text-lg">Team Unassigned</div>
                          ) : activeUpdateModal.status === 'IN PROGRESS' ? (
                             adminRole === 'Global Admin' ? (
                               <div className="bg-orange-500/10 text-orange-400 font-bold py-8 rounded-xl border border-orange-500/20 text-center flex flex-col items-center justify-center gap-3"><CheckCircle size={40}/> <span className="text-lg">Awaiting Department Upload</span></div>
                             ) : (
                               <label className="w-full bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 border border-blue-500/30 text-center py-8 rounded-xl font-bold cursor-pointer block transition flex flex-col items-center justify-center gap-3">
                                 <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                                 <Camera size={40} className={updateImage ? 'text-green-400' : 'text-blue-400'} />
                                 {updateImage ? <span className="text-green-400 text-lg">Proof Locked!</span> : <span className="text-lg">Attach Proof of Work</span>}
                               </label>
                             )
                          ) : activeUpdateModal.status === 'PENDING_ADMIN_APPROVAL' ? (
                             adminRole === 'Global Admin' ? (
                               <div className="flex flex-col items-center justify-center gap-4">
                                  <img src={activeUpdateModal.resolved_image} className="w-full h-32 object-cover rounded-xl border-2 border-orange-500/50 shadow-[0_0_20px_rgba(255,153,51,0.2)]" />
                               </div>
                             ) : (
                               <div className="bg-orange-500/10 text-orange-400 font-bold py-8 rounded-xl border border-orange-500/20 text-center flex flex-col items-center justify-center gap-3"><CheckCircle size={40}/> <span className="text-lg">Verified by Dept. Awaiting Global Admin.</span></div>
                             )
                          ) : activeUpdateModal.status === 'PENDING_REVIEW' ? (
                             <div className="bg-orange-500/10 text-orange-400 font-bold py-8 rounded-xl border border-orange-500/20 text-center flex flex-col items-center justify-center gap-3"><CheckCircle size={40}/> <span className="text-lg">Awaiting Citizen Verification</span></div>
                          ) : (
                             <div className="bg-green-500/10 text-green-400 font-bold py-8 rounded-xl border border-green-500/20 text-center flex flex-col items-center justify-center gap-3"><CheckCircle size={40} /> <span className="text-lg">Protocol Accepted</span></div>
                          )}
                        </div>
                      </div>

                      {adminRole !== 'Global Admin' && updateImage && activeUpdateModal.status === 'IN PROGRESS' && (
                        <motion.button 
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          onClick={submitUpdate}
                          className="w-full bg-gradient-to-r from-orange-500 to-green-600 text-white font-bold py-5 mt-8 rounded-xl shadow-[0_0_20px_rgba(255,153,51,0.3)] hover:brightness-110 transition flex items-center justify-center gap-3 text-xl"
                        >
                          <ShieldCheck size={28} /> Push Proof to Global Admin
                        </motion.button>
                      )}

                      {adminRole === 'Global Admin' && activeUpdateModal.status === 'PENDING_ADMIN_APPROVAL' && (
                        <motion.button 
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          onClick={submitUpdate}
                          className="w-full bg-gradient-to-r from-green-500 to-green-400 text-white font-bold py-5 mt-8 rounded-xl shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:brightness-110 transition flex items-center justify-center gap-3 text-xl"
                        >
                          <ShieldCheck size={28} /> Verify Proof & Dispatch Email to Citizen
                        </motion.button>
                      )}

                      {adminRole === 'Global Admin' && activeUpdateModal.status === 'PENDING' && (
                        <motion.button 
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          onClick={() => {
                             updateComplaint(activeUpdateModal.id, { status: 'REJECTED' });
                             setActiveUpdateModal(null);
                             setToastMsg(`Incident rejected successfully.`);
                             setTimeout(() => setToastMsg(''), 4000);
                          }}
                          className="w-full bg-red-600/20 text-red-400 hover:bg-red-600/40 border border-red-500/30 transition py-4 mt-4 rounded-xl font-bold flex items-center justify-center gap-3 text-lg"
                        >
                          <X size={24} /> Reject Incident (Spam or Invalid)
                        </motion.button>
                      )}
                   </div>
                </div>
             </motion.div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default AdminPortal;
