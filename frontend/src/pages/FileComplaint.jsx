import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { UploadCloud, Mic, MapPin, CheckCircle, Loader2, Copy } from 'lucide-react';
import { supabase } from '../lib/supabase';

import { useGlobal } from '../context/GlobalState';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  const markerRef = useRef(null);
  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          setPosition(marker.getLatLng());
        }
      },
    }),
    [setPosition]
  );

  return position === null ? null : (
    <Marker 
       position={position} 
       draggable={true} 
       eventHandlers={eventHandlers} 
       ref={markerRef} 
    />
  );
}

function FileComplaint() {
  const { addComplaint, userProfile } = useGlobal();
  const [step, setStep] = useState(1);
  const [text, setText] = useState('');
  const [position, setPosition] = useState({ lat: 20.5937, lng: 78.9629 }); // India default
  const [image, setImage] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [aiPreview, setAiPreview] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState(null);
  const [copied, setCopied] = useState(false);

  // Auto AI Preview logic
  useEffect(() => {
    // Attempt global geolocation on load
    if (navigator.geolocation) {
       navigator.geolocation.getCurrentPosition((pos) => {
         setPosition({lat: pos.coords.latitude, lng: pos.coords.longitude});
       }, () => {});
    }
  }, []);

  useEffect(() => {
    if (text.length > 10 && step === 1) {
      const timer = setTimeout(async () => {
        setLoadingAI(true);
        try {
          const res = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, location: [position.lat, position.lng] })
          });
          const data = await res.json();
          setAiPreview(data);
        } catch (e) {
          console.error(e);
        }
        setLoadingAI(false);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [text, position, step]);

  const handleSubmit = async () => {
    setSubmitting(true);
    let finalPrediction = aiPreview;
    
    // Fallback if not previewed
    if (!finalPrediction) {
      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, location: [position.lat, position.lng] })
        });
        finalPrediction = await res.json();
      } catch (e) {
          finalPrediction = { category: "General", priority: "MED🟡", priority_score: 5.0, department: "Govt Admin" };
      }
    }

    const newId = `UG-${Math.floor(Math.random() * 10000)}`;

    const newComplaint = {
        id: newId,
        description: text,
        location: { lat: position.lat, lng: position.lng },
        category: finalPrediction.category,
        priority: finalPrediction.priority,
        priority_score: finalPrediction.priority_score,
        department: finalPrediction.department,
        status: 'PENDING',
        created_at: new Date().toISOString(),
        reporter_name: userProfile.name,
        reporter_phone: userProfile.phone,
        image: image // Save base64 image to global state
    };
    
    addComplaint(newComplaint);

    try {
      await supabase.from('complaints').insert([{
         // optional async push
         description: text,
         location_lat: position.lat,
         location_lng: position.lng
      }]);
    } catch (e) {} // Ignore if no supabase 

    setSubmittedId(newId);
    setStep(3);
    setSubmitting(false);
  };

  const handleDetectLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => alert("Please allow GPS access to detect location.")
      );
    }
  };

  const handleImageUpload = (e) => {
     const file = e.target.files[0];
     if (file) {
       const reader = new FileReader();
       reader.onloadend = () => setImage(reader.result);
       reader.readAsDataURL(file);
     }
  };

  return (
    <div className="w-full max-w-5xl mx-auto mt-8">
      <div className="mb-8 flex justify-between relative">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-white/10 -z-10" />
        {[1, 2, 3].map((s) => (
          <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${step >= s ? 'bg-orange-500 text-white' : 'glass text-gray-500'}`}>
            {s}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Form Panel */}
        <motion.div 
          key="form"
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="glass p-8 rounded-3xl"
        >
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold border-b border-white/10 pb-4">Describe the Issue</h2>
              
              <div>
                <label className="block text-gray-400 mb-2 font-medium">What happened?</label>
                <textarea 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-orange-500 text-white outline-none"
                  rows={4}
                  placeholder="e.g., Rohini flooded roads urgent..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </div>

              <div className="flex gap-4">
                <label className="flex-1 glass py-4 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/10 transition cursor-pointer relative overflow-hidden">
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  {image ? (
                     <div className="absolute inset-0 bg-cover bg-center" style={{backgroundImage: `url(${image})`}} />
                  ) : (
                     <><UploadCloud size={20}/> <span className="text-sm">Upload Photo Required*</span></>
                  )}
                </label>
                <button 
                  onClick={() => setIsRecording(!isRecording)}
                  className={`flex-1 ${isRecording ? 'bg-red-500/20 text-red-500' : 'glass'} py-4 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/10 transition`}
                >
                  <Mic size={20} className={isRecording ? 'animate-pulse' : ''} /> 
                  <span className="text-sm">{isRecording ? 'Recording...' : 'Voice Record'}</span>
                </button>
              </div>

              {/* AI Live Preview Card */}
              <AnimatePresence>
                {text.length > 10 && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-black/30 border border-orange-500/30 rounded-2xl p-4 mt-4 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 blur-[50px] -z-10" />
                    <div className="flex justify-between items-center mb-2">
                       <span className="text-xs font-bold uppercase text-orange-400 tracking-wider flex items-center gap-1">✨ AI Live Analysis</span>
                       {loadingAI && <Loader2 size={14} className="animate-spin text-orange-400" />}
                    </div>
                    {aiPreview && !loadingAI ? (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Category</p>
                          <p className="font-bold">{aiPreview.category}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Department</p>
                          <p className="font-bold">{aiPreview.department}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Priority</p>
                          <p className={`font-bold ${aiPreview.priority.includes('HIGH') ? 'neon-high' : aiPreview.priority.includes('MED') ? 'neon-med' : 'neon-low'}`}>
                            {aiPreview.priority} ({aiPreview.priority_score})
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">Analyzing your text metrics...</p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <button 
                onClick={() => setStep(2)}
                disabled={text.length < 5 || !image}
                className="w-full bg-white text-black font-bold py-4 rounded-2xl mt-4 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {!image ? 'Please upload an image first' : 'Next Step: Location'}
              </button>
            </div>
          )}

          {step === 2 && (
             <div className="space-y-6">
               <h2 className="text-3xl font-bold border-b border-white/10 pb-4">Pin Location</h2>
               <p className="text-gray-400">Click on the map to pinpoint exactly where this issue is located.</p>
               
               <div className="glass p-4 rounded-2xl flex items-center gap-3">
                 <MapPin className="text-orange-500" />
                 <div>
                   <p className="text-xs text-gray-400">Selected Coordinates</p>
                   <p className="font-mono text-sm">{position.lat.toFixed(4)}, {position.lng.toFixed(4)}</p>
                 </div>
               </div>

               <div className="flex gap-4 pt-4">
                 <button onClick={() => setStep(1)} className="glass py-4 px-6 rounded-2xl hover:bg-white/10">Back</button>
                 <button 
                  onClick={handleSubmit} 
                  disabled={submitting}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-green-600 text-white font-bold py-4 rounded-2xl hover:brightness-110 flex items-center justify-center"
                 >
                   {submitting ? <Loader2 className="animate-spin" /> : "Submit to Govt"}
                 </button>
               </div>
             </div>
          )}

          {step === 3 && (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-10 space-y-6">
               <CheckCircle size={80} className="mx-auto text-green-500 drop-shadow-[0_0_20px_rgba(34,197,94,0.5)]" />
               <h2 className="text-4xl font-bold">Ticket Raised</h2>
               <p className="text-gray-400">Your complaint has been successfully analyzed by AI and sent to the concerned department.</p>
               
               <div className="glass inline-block p-6 rounded-2xl mt-4">
                 <p className="text-sm text-gray-400 mb-1">Tracking ID</p>
                 <div className="flex items-center justify-center gap-3">
                   <p className="text-2xl font-mono font-bold tracking-widest">{submittedId?.toUpperCase()}</p>
                   <button 
                     onClick={() => {
                        navigator.clipboard.writeText(submittedId);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                     }} 
                     className="p-2 hover:bg-white/10 rounded-lg transition" 
                     title="Copy ID"
                   >
                     {copied ? <CheckCircle size={20} className="text-green-500" /> : <Copy size={20} className="text-gray-400 hover:text-white" />}
                   </button>
                 </div>
               </div>

               <button onClick={() => window.location.href='/track'} className="block w-full bg-white text-black font-bold py-4 rounded-2xl mt-4 hover:bg-gray-200">
                 Track Live Status
               </button>
            </motion.div>
          )}
        </motion.div>

        {/* Right Map Panel */}
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="relative h-[600px] w-full rounded-3xl overflow-hidden glass border-2 border-white/5 shadow-2xl"
          style={{ perspective: '1000px' }} // For future 3D tilt
        >
           {/* Mocking the tilt via CSS transform on the container */}
           <div className="w-full h-full transform transition-transform duration-700 hover:rotate-x-[5deg] hover:rotate-y-[-5deg] hover:scale-105 origin-center">
             <div className="absolute top-4 right-4 z-[400]">
               <button onClick={handleDetectLocation} type="button" className="bg-orange-500/80 backdrop-blur text-white shadow-lg px-4 py-2 rounded-full font-bold flex items-center gap-2 hover:bg-orange-600 transition border border-orange-400/50">
                 <MapPin size={16}/> Detect My Location
               </button>
             </div>
             <MapContainer 
               center={[position.lat || 20.5937, position.lng || 78.9629]} 
               zoom={position.lat === 20.5937 ? 5 : 13} 
               maxBounds={[ [8.4, 68.7], [37.6, 97.2] ]}
               maxBoundsViscosity={1.0}
               style={{ height: '100%', width: '100%', filter: 'invert(90%) hue-rotate(180deg)' }}
             >
               {/* Using CartoDB Dark Matter for a sleek look */}
               <TileLayer
                 attribution='&copy; OpenStreetMap'
                 url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
               />
               <LocationMarker position={position} setPosition={setPosition} />
             </MapContainer>
           </div>
           
           {/* Overlay overlay */}
           <div className="absolute bottom-4 right-4 glass px-4 py-2 rounded-xl z-[1000] text-sm pointer-events-none flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Live Map
           </div>
        </motion.div>

      </div>
    </div>
  );
}

export default FileComplaint;
