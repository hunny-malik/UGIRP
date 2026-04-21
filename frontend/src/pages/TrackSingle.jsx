import React, { useState, useEffect } from 'react';
import { useGlobal } from '../context/GlobalState';
import { Search, MapPin, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

function TrackSingle() { 
  const { complaints, updateComplaint } = useGlobal();
  const [search, setSearch] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    if (idParam) {
      setSearch(idParam);
      setTimeout(() => {
        const found = complaints.find(c => c.id.toUpperCase() === idParam.toUpperCase());
        setResult(found || 'NOT_FOUND');
      }, 50);
    }
  }, [complaints]);

  const handleSearch = () => {
    const found = complaints.find(c => c.id.toUpperCase() === search.toUpperCase());
    setResult(found || 'NOT_FOUND');
  };

  return (
    <div className='p-4 z-10 relative max-w-2xl mx-auto'>
       <h1 className='text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-green-500 text-center mb-8'>Track Status</h1>
       
       <div className='glass p-4 rounded-3xl flex gap-2'>
         <input 
           type='text' 
           value={search}
           onChange={(e) => setSearch(e.target.value)}
           onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
           placeholder='Enter Tracking ID (e.g., UG-1029)' 
           className='w-full bg-transparent p-3 rounded-lg outline-none text-xl tracking-widest' 
         />
         <button onClick={handleSearch} className="bg-white text-black px-6 rounded-2xl font-bold hover:bg-gray-200">
           <Search size={24} />
         </button>
       </div>

       {result === 'NOT_FOUND' && (
         <div className="mt-8 text-center text-red-400 glass p-6 rounded-3xl">
            <h3 className="text-xl font-bold">Ticket Not Found</h3>
            <p>Please double-check your ID.</p>
         </div>
       )}

       {result && result !== 'NOT_FOUND' && (
         <div className="mt-8 glass-dark p-8 rounded-3xl space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-400 uppercase">Tracking ID</p>
                <p className="text-3xl font-mono font-bold">{result.id}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-400 uppercase">Department</p>
                <p className="font-bold">{result.department}</p>
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-xl border border-white/10">
              <p className="font-medium text-lg leading-snug">{result.description}</p>
              <p className="text-xs text-gray-500 mt-2 flex items-center gap-1"><MapPin size={12}/> {result.location.lat.toFixed(4)}, {result.location.lng.toFixed(4)}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="glass p-4 rounded-2xl text-center">
                 <p className="text-gray-400 text-xs uppercase mb-1">Status</p>
               <div className="flex items-center justify-center gap-2 font-bold">
                   {result.status === 'RESOLVED' ? <CheckCircle size={18} className="text-green-500" /> : 
                    result.status === 'PENDING_REVIEW' ? <AlertTriangle size={18} className="text-purple-500" /> :
                    result.status === 'PENDING' ? <AlertTriangle size={18} className="text-orange-500" /> :
                    <Clock size={18} className="text-blue-500" />}
                   {result.status}
                 </div>
              </div>
              <div className="glass p-4 rounded-2xl text-center">
                 <p className="text-gray-400 text-xs uppercase mb-1">Priority</p>
                 <div className={`font-bold ${result.priority.includes('HIGH') ? 'neon-high' : result.priority.includes('MED') ? 'neon-med' : 'neon-low'}`}>
                   {result.priority}
                 </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <h4 className="font-bold">Attached Evidence</h4>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                   <p className="text-sm text-gray-400 mb-2">Original</p>
                   {result.image ? (
                     <img src={result.image} className="w-full h-32 object-cover rounded-xl" alt="Issue" />
                   ) : <div className="w-full h-32 glass rounded-xl flex items-center justify-center text-sm text-gray-500">No Image</div>}
                 </div>
                 {(result.status === 'RESOLVED' || result.status === 'PENDING_REVIEW') && result.resolved_image && (
                   <div className="flex flex-col h-full">
                     <p className={`text-sm mb-2 ${result.status === 'RESOLVED' ? 'text-green-400' : 'text-orange-400'}`}>Resolution Proof</p>
                     <img src={result.resolved_image} className={`w-full h-32 object-cover rounded-xl border-2 ${result.status === 'RESOLVED' ? 'border-green-500/50' : 'border-orange-500/50'}`} alt="Resolved" />
                     {result.status === 'PENDING_REVIEW' && (
                        <div className="flex gap-2 w-full mt-2">
                           <button 
                             onClick={() => {
                               updateComplaint(result.id, { status: 'RESOLVED' });
                               setResult(prev => ({...prev, status: 'RESOLVED'}));
                             }}
                             className="flex-1 bg-green-500 text-white font-bold py-2 rounded-lg hover:bg-green-600 transition"
                           >
                             Accept
                           </button>
                           <button 
                             onClick={() => {
                               updateComplaint(result.id, { status: 'IN PROGRESS', resolved_image: null });
                               setResult(prev => ({...prev, status: 'IN PROGRESS', resolved_image: null}));
                             }}
                             className="flex-1 bg-red-500 text-white font-bold py-2 rounded-lg hover:bg-red-600 transition"
                           >
                             Reject
                           </button>
                        </div>
                     )}
                   </div>
                 )}
              </div>
            </div>
         </div>
       )}
    </div>
  ); 
}
export default TrackSingle;
