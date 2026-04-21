import React, { createContext, useState, useContext, useEffect } from 'react';

const GlobalContext = createContext();

export function GlobalProvider({ children }) {
  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem('ugirp_user');
    if (saved) return JSON.parse(saved);
    return { name: 'Rahul Sharma', phone: '9876543210', email: 'rahul.s@example.com' };
  });

  const [language, setLanguage] = useState(() => localStorage.getItem('ugirp_lang') || 'en');

  const t = (text) => {
    const dict = {
      hi: {
        "File Complaint": "शिकायत दर्ज करें",
        "Track Issue": "ट्रैक करें",
        "Citizen Portal": "नागरिक पोर्टल",
        "Admin Portal": "प्रशासन",
        "Dashboard": "डैशबोर्ड"
      }
    };
    if (language === 'en') return text;
    return dict[language]?.[text] || text;
  };

  const [complaints, setComplaints] = useState(() => {
    const saved = localStorage.getItem('ugirp_complaints');
    if (saved) return JSON.parse(saved);
    return [
      { 
        id: 'UG-1029', 
        description: 'Massive flood causing road block', 
        status: 'PENDING', 
        priority: 'HIGH🔴', 
        priority_score: 9.2,
        created_at: new Date().toISOString(), 
        department: 'Water Dept',
        location: { lat: 28.7, lng: 77.1 },
        reporter_name: 'Rahul Sharma',
        reporter_phone: '9876543210',
        image: null,
        resolved_image: null
      },
      { 
        id: 'UG-1028', 
        description: 'Street light broken', 
        status: 'IN PROGRESS', 
        priority: 'MED🟡', 
        priority_score: 5.5,
        created_at: new Date(Date.now() - 86400000).toISOString(), 
        department: 'City Council',
        location: { lat: 28.63, lng: 77.21 },
        reporter_name: 'Rahul Sharma',
        reporter_phone: '9876543210',
        image: null,
        resolved_image: null
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('ugirp_user', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('ugirp_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('ugirp_complaints', JSON.stringify(complaints));
  }, [complaints]);

  const addComplaint = (complaint) => {
    setComplaints(prev => [complaint, ...prev]);
  };

  const updateComplaint = (id, updates) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  return (
    <GlobalContext.Provider value={{ complaints, addComplaint, updateComplaint, userProfile, setUserProfile, language, setLanguage, t }}>
      {children}
    </GlobalContext.Provider>
  );
}

export const useGlobal = () => useContext(GlobalContext);
