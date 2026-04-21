import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, AlertTriangle, Copy, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useGlobal } from '../context/GlobalState';

function Dashboard() {
  const { complaints } = useGlobal();
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    // Simulate slight network load for feel
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.text('UGIRP Civic Dashboard Report', 14, 20);
    doc.setFontSize(11);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    
    const tableData = complaints.map(c => [
      c.id.toUpperCase(), 
      c.department || 'Unassigned', 
      c.status, 
      c.priority.replace(/[^a-zA-Z]/g, ''), 
      new Date(c.created_at).toLocaleDateString()
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['Tracking ID', 'Department', 'Status', 'Priority', 'Date Filed']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [249, 115, 22] } // Orange 500
    });
    
    doc.save('ugirp_civic_report.pdf');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 relative">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-white">My Dashboard</h1>
          <p className="text-gray-400 mt-2">Track your civic contributions globally.</p>
        </div>
        <button onClick={handleDownloadPDF} className="glass px-6 py-3 rounded-full hover:bg-white/20 transition-colors flex items-center gap-2">
          <Download size={18} /> Download PDF Report
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {[1,2,3].map(i => <div key={i} className="h-64 glass-dark rounded-3xl animate-pulse" />)}
        </div>
      ) : (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {complaints.map(c => (
             <motion.div 
               key={c.id} 
               variants={itemVariants} 
               onClick={() => window.location.href = `/track?id=${c.id}`}
               className="cursor-pointer glass-dark rounded-3xl hover:bg-white/5 transition-colors relative overflow-hidden flex flex-col"
             >
               {c.image && (
                  <div className="h-32 w-full bg-cover bg-center" style={{backgroundImage: `url(${c.image})`}}>
                    <div className="w-full h-full bg-gradient-to-t from-black/80 to-transparent" />
                  </div>
               )}
               <div className="p-6 flex-1 flex flex-col relative">
                 <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-[50px] opacity-20 bg-${c.priority.includes('HIGH') ? 'red' : c.priority.includes('MED') ? 'yellow' : 'green'}-500`} />
                 
                 <div className="flex justify-between items-start mb-2">
                   <div className="flex items-center gap-3">
                     <p className="font-mono text-lg font-bold">{c.id.toUpperCase()}</p>
                     <button 
                       onClick={(e) => { 
                         e.stopPropagation(); 
                         navigator.clipboard.writeText(c.id); 
                         setCopiedId(c.id);
                         setTimeout(() => setCopiedId(null), 2000);
                       }} 
                       className="p-1 hover:bg-white/10 rounded transition" 
                       title="Copy ID">
                       {copiedId === c.id ? <CheckCircle size={16} className="text-green-500" /> : <Copy size={16} className="text-gray-400 hover:text-white" />}
                     </button>
                   </div>
                   <div className={`px-3 py-1 rounded-full text-xs font-bold ${c.priority.includes('HIGH') ? 'neon-high bg-red-500/10' : c.priority.includes('MED') ? 'neon-med bg-yellow-500/10' : 'neon-low bg-green-500/10'}`}>
                     {c.priority}
                   </div>
                 </div>

                 <p className="text-gray-200 font-medium mb-4 line-clamp-2">{c.description}</p>
                 
                 <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-4">
                   <div className="flex items-center gap-2 text-sm text-gray-400">
                     {c.status === 'RESOLVED' ? <CheckCircle size={16} className="text-green-500" /> : 
                      c.status === 'PENDING_REVIEW' ? <AlertTriangle size={16} className="text-purple-500" /> :
                      c.status === 'PENDING' ? <AlertTriangle size={16} className="text-orange-500" /> : <Clock size={16} className="text-blue-500" />}
                     {c.status}
                   </div>
                   <div className="text-sm font-semibold text-white/70">{c.department}</div>
                 </div>
               </div>
             </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

export default Dashboard;
