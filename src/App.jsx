import React, { useState, useEffect, useRef } from 'react';
import { indianCities, allowedPincodes } from './data';



const stepsFlow = [
  { 
    id: 'welcome', 
    type: 'statement', 
    tracker: 1,
    text: "👋 Hi! Welcome to JB Design.\n\nI am your AI Design Assistant.\nI'll ask a few quick questions to understand your property parameters and design prerequisites.\n\nLet's get started!" 
  },
  { 
    id: 'name', 
    type: 'text', 
    tracker: 1,
    label: "To begin, what is your full name?", 
    placeholder: "e.g. Ramesh Patel" 
  },
  { 
    id: 'mobile', 
    type: 'number', 
    tracker: 1,
    label: "Excellent. What is your mobile number?", 
    placeholder: "e.g. 9876543210" 
  },
  { 
    id: 'city', 
    type: 'cityDropdown', 
    tracker: 1,
    label: "Which city in India is your property located in?"
  },
  {
    id: 'pincode',
    type: 'pincodeDropdown',
    tracker: 1,
    label: "Please select or search your property Area & Pincode:"
  },
  { 
    id: 'property_type', 
    type: 'select', 
    tracker: 2,
    label: "What type of property do you have?", 
    options: ["Apartment", "Villa", "Independent House", "Office", "Retail Shop", "Restaurant", "Hotel", "Clinic", "Other"] 
  },
  { 
    id: 'property_status', 
    type: 'select', 
    tracker: 2,
    label: "Is your property currently...", 
    options: ["New Property", "Under Construction", "Renovation", "Ready to Move"] 
  },
  { 
    id: 'property_size', 
    type: 'select', 
    tracker: 2,
    label: "What is your approximate property size?", 
    options: ["Under 500 sq ft", "500–1000 sq ft", "1000–1500 sq ft", "1500–2500 sq ft", "Above 2500 sq ft"] 
  },
  { 
    id: 'bedrooms', 
    type: 'select', 
    tracker: 2,
    label: "What is the number of bedrooms under scope?", 
    options: ["1 BHK", "2 BHK", "3 BHK", "4 BHK", "5+ BHK", "Not Applicable (Commercial)"] 
  },
  { 
    id: 'services', 
    type: 'multiselect', 
    tracker: 3,
    label: "Which design services do you need? (Choose all that apply)", 
    options: ["Complete Interior Design", "Modular Kitchen", "Vendor", "Living Room", "Bedroom Design", "Wardrobe", "False Ceiling", "Lighting Design", "Furniture", "Bathroom", "Home Office", "Office Interior", "Commercial Interior", "3D Design Only", "Renovation", "Turnkey Interior"] 
  },
  { 
    id: 'budget', 
    type: 'select', 
    tracker: 4,
    label: "What is your approximate planning budget?", 
    options: ["Under ₹3 Lakhs", "₹3–5 Lakhs", "₹5–10 Lakhs", "₹10–20 Lakhs", "₹20–50 Lakhs", "₹50 Lakhs+"] 
  },
  { 
    id: 'timeline', 
    type: 'select', 
    tracker: 4,
    label: "When do you want to initiate this project?", 
    options: ["Immediately", "Within 1 Month", "2–3 Months", "3–6 Months", "Just Exploring"] 
  },
  { 
    id: 'inspiration', 
    type: 'file', 
    tracker: 3,
    label: "Do you have any reference or space design images to upload?" 
  },
  { 
    id: 'site_visit', 
    type: 'select', 
    tracker: 5,
    label: "Would you like a premium Site Visit & Space Assessment? (There is an applicable fee of ₹300)", 
    options: ["Yes, schedule visit (₹300 charge)", "No, let's connect online/office"] 
  },
  { 
    id: 'meeting_mode', 
    type: 'select', 
    tracker: 5,
    label: "How would you prefer to conduct our initial consultation session?", 
    options: ["Phone Call", "WhatsApp", "Video Meeting", "Office Visit", "Site Visit"] 
  },
  { 
    id: 'meeting_date', 
    type: 'date', 
    tracker: 5,
    label: "Select your preferred consultation date:" 
  },
  { 
    id: 'notes', 
    type: 'textarea', 
    tracker: 5,
    label: "Please share any additional details or notes:" 
  },
  { 
    id: 'finish', 
    type: 'statement', 
    tracker: 5,
    text: "🎉 Thank you!\n\nOur design team has successfully received your parameters.\n\nHere's what happens next:\n✅ Your project details are saved secure.\n✅ You'll receive an estimated budget proposal.\n✅ One of our architects will contact you within 24 hours." 
  }
];

// Compress client-side image uploads using Canvas to reduce payload sizes by 95%+
const compressImage = (base64Str, maxWidth = 800, maxHeight = 800) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      // Maintain aspect ratio
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      // Convert to compressed jpeg (60% quality is perfect for preview)
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.6);
      resolve(compressedDataUrl);
    };
    img.onerror = () => {
      resolve(base64Str); // Fallback to raw input on parse error
    };
  });
};

export default function App() {
  // Chat state
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [history, setHistory] = useState([]);
  const [responses, setResponses] = useState({});
  const [trackerId, setTrackerId] = useState(1);

  // Dynamic inputs local states
  const [textInput, setTextInput] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [pinQuery, setPinQuery] = useState('');
  const [selectedPin, setSelectedPin] = useState('');
  const [multiSelections, setMultiSelections] = useState(new Set());
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadedBase64s, setUploadedBase64s] = useState([]);
  const [dateInput, setDateInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  
  // Validation errors
  const [inputError, setInputError] = useState('');

  // Admin controls
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  
  // Leads & analytics
  const [leadsList, setLeadsList] = useState([]);
  const [adminSearch, setAdminSearch] = useState('');
  const [filterBedrooms, setFilterBedrooms] = useState('');
  const [filterPropertyType, setFilterPropertyType] = useState('');
  const [filterSiteVisit, setFilterSiteVisit] = useState('');
  const [filterBudget, setFilterBudget] = useState('');
  const [filterPincode, setFilterPincode] = useState('');
  const [activePreviewImage, setActivePreviewImage] = useState(null);

  // UI Toast
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  // Refs for scrolling
  const chatWindowRef = useRef(null);

  // Trigger toast utility
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  // Scroll to bottom helper
  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
    }
  }, [history]);

  // Execute chatbot steps
  useEffect(() => {
    if (currentStepIdx >= stepsFlow.length) return;
    const currentStep = stepsFlow[currentStepIdx];
    setTrackerId(currentStep.tracker);

    if (currentStep.type === 'statement') {
      // Add bot message
      setHistory(prev => [...prev, { type: 'bot', text: currentStep.text }]);
      
      // If final step, submit to backend
      if (currentStep.id === 'finish') {
        saveLeadSubmission();
      }

      // Auto-advance statements after a small delay
      const timer = setTimeout(() => {
        setCurrentStepIdx(prev => prev + 1);
      }, 2500);
      return () => clearTimeout(timer);
    } else {
      // For questions, show bot prompt
      setHistory(prev => [...prev, { type: 'bot', text: currentStep.label }]);
    }
  }, [currentStepIdx]);

  // Handle saving new lead to Express Backend
  const saveLeadSubmission = async () => {
    const payload = {
      name: responses['name'] || 'Unknown Client',
      mobile: responses['mobile'] || 'N/A',
      city: responses['city'] || 'N/A',
      pincode: responses['pincode'] || 'N/A',
      property_type: responses['property_type'] || 'N/A',
      property_status: responses['property_status'] || 'N/A',
      property_size: responses['property_size'] || 'N/A',
      bedrooms: responses['bedrooms'] || 'N/A',
      services: responses['services'] || 'N/A',
      budget: responses['budget'] || 'N/A',
      timeline: responses['timeline'] || 'N/A',
      inspiration: responses['inspiration'] || 'None',
      site_visit: responses['site_visit'] || 'N/A',
      meeting_mode: responses['meeting_mode'] || 'N/A',
      meeting_date: responses['meeting_date'] || 'N/A',
      notes: responses['notes'] || 'No additional insights added'
    };

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (response.ok) {
        showToast("Lead synchronized with Supabase database!");
      } else {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to submit lead");
      }
    } catch (err) {
      console.error("Failed to commit to Supabase server:", err);
      showToast("Error saving to database. Saving locally in memory.", "warning");
      
      // Sandbox fallback commit locally
      const sandboxPayload = {
        ...payload,
        id: 'mem-' + Date.now(),
        timestamp: new Date().toISOString()
      };
      setLeadsList(prev => [sandboxPayload, ...prev]);
    }
  };

  // Submit User Answer
  const submitAnswer = (answerText, dataValue = null) => {
    const step = stepsFlow[currentStepIdx];
    
    // Save response mapping
    setResponses(prev => ({
      ...prev,
      [step.id]: dataValue !== null ? dataValue : answerText
    }));

    // Add user message to screen
    setHistory(prev => [...prev, { type: 'user', text: answerText }]);

    // Clear input errors & local values
    setInputError('');
    setTextInput('');
    setSelectedCity('');
    setSelectedPin('');
    setCityQuery('');
    setPinQuery('');
    setMultiSelections(new Set());
    setUploadedFiles([]);
    setUploadedBase64s([]);
    setDateInput('');
    setNotesInput('');

    // Advance step index after brief typing indicator timeout
    setTimeout(() => {
      setCurrentStepIdx(prev => prev + 1);
    }, 600);
  };

  // Input Handlers
  const handleTextSubmit = () => {
    const trimmed = textInput.trim();
    if (!trimmed) {
      setInputError('Please provide a valid entry.');
      return;
    }
    
    const step = stepsFlow[currentStepIdx];
    if (step.type === 'number') {
      const phoneDigits = trimmed.replace(/[\s-]/g, '');
      if (!/^\d{10}$/.test(phoneDigits)) {
        setInputError('Please enter a valid 10-digit mobile number.');
        return;
      }
    }
    submitAnswer(trimmed);
  };

  // City Search logic
  const filteredCities = indianCities.filter(c => 
    c.toLowerCase().includes(cityQuery.toLowerCase().trim())
  );

  // Pincode Search logic
  const filteredPincodes = allowedPincodes.filter(item => 
    item.n.toLowerCase().includes(pinQuery.toLowerCase().trim()) || 
    item.p.includes(pinQuery.trim())
  );
  const displayedPincodes = pinQuery ? filteredPincodes : filteredPincodes.slice(0, 30);

  // Multi-select service toggle
  const toggleMultiSelect = (option) => {
    const copy = new Set(multiSelections);
    if (copy.has(option)) {
      copy.delete(option);
    } else {
      copy.add(option);
    }
    setMultiSelections(copy);
  };

  // File upload logic (with integrated client-side canvas compression)
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadedFiles(files);
    
    // Generate previews
    const base64Promises = files.map(file => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target.result);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(base64Promises).then(async (results) => {
      // Compress each image to lightweight JPEG to prevent server PayloadTooLargeError and make database operations lightning fast
      const compressedResults = await Promise.all(
        results.map(base64 => compressImage(base64))
      );
      setUploadedBase64s(compressedResults);
    });
  };

  // Restart session
  const restartChatSession = () => {
    setHistory([]);
    setResponses({});
    setCurrentStepIdx(0);
    setTrackerId(1);
    setInputError('');
    setTextInput('');
    setSelectedCity('');
    setSelectedPin('');
    setCityQuery('');
    setPinQuery('');
    setMultiSelections(new Set());
    setUploadedFiles([]);
    setUploadedBase64s([]);
    setDateInput('');
    setNotesInput('');
  };

  // Verify passcode & open admin
  const verifyPasscode = async () => {
    if (authPassword.trim() === 'jbdesign@chatbot') {
      setAuthError(false);
      setShowAuthModal(false);
      
      // Fetch leads from backend
      try {
        const res = await fetch('/api/leads', {
          headers: { 'x-admin-passcode': 'jbdesign@chatbot' }
        });
        if (res.ok) {
          const data = await res.json();
          setLeadsList(data || []);
        } else {
          showToast("Failed to fetch leads from backend.", "warning");
        }
      } catch (err) {
        console.error("Fetch API error:", err);
        showToast("Backend connection failed.", "warning");
      }
      setShowAdminPanel(true);
    } else {
      setAuthError(true);
    }
  };

  // Delete a lead (Admin only)
  const handleDeleteLead = async (id) => {
    if (!window.confirm("Are you sure you want to delete this lead?")) {
      return;
    }

    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-passcode': 'jbdesign@chatbot' }
      });
      if (res.ok) {
        setLeadsList(prev => prev.filter(l => l.id !== id));
        showToast("Lead deleted successfully!");
      } else {
        const data = await res.json();
        showToast(data.error || "Failed to delete lead.", "warning");
      }
    } catch (err) {
      console.error("Delete API error:", err);
      showToast("Backend connection failed.", "warning");
    }
  };

  // Export leads to CSV (exports ONLY currently filtered leads)
  const exportCSV = () => {
    if (filteredLeads.length === 0) {
      showToast("No matching leads available to export.", "warning");
      return;
    }

    const headers = [
      "Timestamp", "Name", "Mobile Number", "City", "Pincode / Area", 
      "Property Type", "Status", "Size", "Bedrooms", 
      "Services", "Budget", "Timeline", "Inspiration Files", 
      "Site Visit", "Meeting Mode", "Meeting Date", "Additional Notes"
    ];

    let csvContent = "\uFEFF"; // BOM for UTF-8 Excel compatibility
    csvContent += headers.map(h => `"${h.replace(/"/g, '""')}"`).join(",") + "\r\n";

    filteredLeads.forEach(row => {
      const rowValues = [
        row.timestamp || '',
        row.name || '',
        row.mobile || '',
        row.city || '',
        row.pincode || '',
        row.property_type || '',
        row.property_status || '',
        row.property_size || '',
        row.bedrooms || '',
        row.services || '',
        row.budget || '',
        row.timeline || '',
        row.inspiration || '',
        row.site_visit || '',
        row.meeting_mode || '',
        row.meeting_date || '',
        row.notes || ''
      ];

      csvContent += rowValues.map(v => {
        const cleanVal = String(v).replace(/"/g, '""');
        return `"${cleanVal}"`;
      }).join(",") + "\r\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `JB_Design_Consultation_Leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link); // Use link node directly to cleanup
    showToast("Export finished. Sheet downloaded successfully!");
  };

  // Extract unique pincodes present in the leads database for dynamic dropdown filtering
  const uniquePincodes = Array.from(new Set(leadsList.map(l => l.pincode).filter(Boolean))).sort();

  // Filter admin table by search text + dropdown options
  const filteredLeads = leadsList.filter(l => {
    // 1. Text Search Query
    const q = adminSearch.toLowerCase().trim();
    if (q) {
      const matchText = (l.name || '').toLowerCase().includes(q) ||
                        (l.mobile || '').toLowerCase().includes(q) ||
                        (l.city || '').toLowerCase().includes(q) ||
                        (l.pincode || '').toLowerCase().includes(q) ||
                        (l.property_type || '').toLowerCase().includes(q) ||
                        (l.services || '').toLowerCase().includes(q);
      if (!matchText) return false;
    }

    // 2. Pincode Filter
    if (filterPincode && l.pincode !== filterPincode) {
      return false;
    }

    // 3. Bedrooms Filter
    if (filterBedrooms && l.bedrooms !== filterBedrooms) {
      return false;
    }

    // 4. Property Type Filter
    if (filterPropertyType && l.property_type !== filterPropertyType) {
      return false;
    }

    // 5. Site Visit Filter
    if (filterSiteVisit) {
      const isYes = l.site_visit && l.site_visit.toLowerCase().includes('yes');
      if (filterSiteVisit === 'Yes' && !isYes) return false;
      if (filterSiteVisit === 'No' && isYes) return false;
    }

    // 6. Budget Filter
    if (filterBudget && l.budget !== filterBudget) {
      return false;
    }

    return true;
  });

  // Calculate stats counters
  const totalLeads = leadsList.length;
  const siteVisitsCount = leadsList.filter(l => l.site_visit && l.site_visit.includes('300')).length;
  const turnkeyCount = leadsList.filter(l => l.services && l.services.toLowerCase().includes('turnkey')).length;
  const highBudgetCount = leadsList.filter(l => {
    const b = l.budget || '';
    return b.includes('10–20') || b.includes('20–50') || b.includes('50 Lakhs');
  }).length;

  // Active step rendering helper
  const getStepClass = (index) => {
    if (index < trackerId) {
      return "flex items-center gap-4 transition-all duration-300 opacity-100";
    } else if (index === trackerId) {
      return "flex items-center gap-4 transition-all duration-300 opacity-100";
    } else {
      return "flex items-center gap-4 transition-all duration-300 opacity-40";
    }
  };

  const getStepIconClass = (index) => {
    if (index < trackerId) {
      return "w-8 h-8 rounded-full flex items-center justify-center text-xs bg-jb-cyan text-jb-darkBg border border-jb-cyan font-bold transition-all duration-300";
    } else if (index === trackerId) {
      return "w-8 h-8 rounded-full flex items-center justify-center text-xs bg-jb-darkBg text-jb-cyan border-2 border-jb-cyan font-bold ring-4 ring-slate-800/20 transition-all duration-300";
    } else {
      return "w-8 h-8 rounded-full flex items-center justify-center text-xs bg-transparent text-slate-400 border border-slate-600 transition-all duration-300";
    }
  };

  const tomorrowDateStr = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <div className="w-full max-w-2xl bg-jb-lightBg rounded-none md:rounded-2xl overflow-hidden premium-shadow flex flex-col h-screen md:h-[820px] border border-slate-200 relative mx-auto">
      
      {/* Right Chat Panel: Interactive Chat Canvas */}
      <div id="chat-panel" className="w-full flex flex-col h-full bg-jb-lightBg transition-all duration-300">
        
        {/* Chat Area Header */}
        <div className="p-4 md:p-6 bg-white border-b border-jb-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center p-1 border border-slate-200">
                <img src="/logo.png" className="w-full h-full object-contain" alt="JB Design Logo" />
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
            </div>
            <div>
              <h3 className="font-cinzel font-bold tracking-wider text-sm md:text-base text-jb-darkBg">JB Design Concierge</h3>
              <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span> Assistant Online
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => { setAuthPassword(''); setAuthError(false); setShowAuthModal(true); }} 
              title="Secure Admin Panel" 
              className="w-9 h-9 rounded-lg border border-jb-border hover:border-jb-cyan flex items-center justify-center text-amber-500 hover:text-white hover:bg-amber-500 transition-all bg-white shadow-sm"
            >
              <i className="fa-solid fa-key text-sm"></i>
            </button>
            <button 
              onClick={restartChatSession} 
              title="Restart Consultation" 
              className="w-9 h-9 rounded-lg border border-jb-border hover:border-jb-cyan flex items-center justify-center text-jb-textMuted hover:text-jb-cyan transition-all bg-white shadow-sm"
            >
              <i className="fa-solid fa-rotate-left text-sm"></i>
            </button>
          </div>
        </div>

        {/* Chat History Window Scroll Area */}
        <div ref={chatWindowRef} className="flex-1 p-4 md:p-6 overflow-y-auto space-y-6">
          {history.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.type === 'user' ? 'justify-end' : ''} animate-fade-up`}>
              {msg.type === 'bot' && (
                <div className="w-8 h-8 rounded-lg bg-white flex-shrink-0 flex items-center justify-center p-1 border border-slate-200">
                  <img src="/logo.png" className="w-full h-full object-contain" alt="JB Logo" />
                </div>
              )}
              
              <div 
                className={`text-[13px] md:text-[14px] p-4 leading-relaxed max-w-[85%] font-medium shadow-sm ${
                  msg.type === 'user'
                    ? 'bg-jb-darkBg text-white rounded-tl-xl rounded-br-xl rounded-bl-xl border border-slate-800'
                    : 'bg-white text-jb-textDark rounded-tr-xl rounded-br-xl rounded-bl-xl border border-jb-border'
                }`}
                dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br>') }}
              />

              {msg.type === 'user' && (
                <div className="w-8 h-8 rounded-full bg-jb-cyan flex-shrink-0 flex items-center justify-center text-jb-darkBg text-xs font-bold">
                  U
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Dynamic Control Board */}
        <div className="p-4 md:p-6 bg-white border-t border-jb-border">
          {currentStepIdx < stepsFlow.length && (() => {
            const step = stepsFlow[currentStepIdx];
            
            if (step.type === 'statement') {
              return (
                <div className="flex items-center justify-center text-jb-textMuted text-xs font-medium py-4">
                  <span className="w-2 h-2 bg-jb-cyan rounded-full animate-ping mr-2"></span> Preparing next questionnaire phase...
                </div>
              );
            }

            if (['text', 'number'].includes(step.type)) {
              return (
                <div className="flex flex-col gap-2 w-full">
                  <div className="flex gap-2 w-full">
                    <input 
                      type="text" 
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder={step.placeholder || ''} 
                      onKeyDown={(e) => { if (e.key === 'Enter') handleTextSubmit(); }}
                      className="flex-1 border border-jb-border px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-jb-cyan focus:border-transparent text-sm font-medium bg-jb-lightBg text-jb-textDark"
                      autoFocus
                    />
                    <button 
                      onClick={handleTextSubmit} 
                      className="bg-jb-cyan hover:bg-jb-cyanHover text-jb-darkBg px-5 py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-200"
                    >
                      Continue <i className="fa-solid fa-chevron-right ml-1"></i>
                    </button>
                  </div>
                  {inputError && (
                    <p className="text-xs text-red-600 font-semibold">
                      <i className="fa-solid fa-circle-exclamation mr-1"></i> {inputError}
                    </p>
                  )}
                </div>
              );
            }

            if (step.type === 'cityDropdown') {
              return (
                <div className="flex flex-col gap-3 w-full relative">
                  <div className="flex flex-col md:flex-row gap-2 w-full">
                    <div className="relative flex-1">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-jb-textMuted">
                        <i className="fa-solid fa-magnifying-glass text-xs"></i>
                      </span>
                      <input 
                        type="text"
                        value={cityQuery}
                        onChange={(e) => setCityQuery(e.target.value)}
                        placeholder="Type city in India to search..." 
                        className="w-full border border-jb-border pl-9 pr-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-jb-cyan focus:border-transparent text-sm font-medium bg-jb-lightBg text-jb-textDark"
                      />
                    </div>
                    <button 
                      onClick={() => submitAnswer(selectedCity)}
                      disabled={!selectedCity}
                      className="bg-jb-cyan hover:bg-jb-cyanHover text-jb-darkBg disabled:opacity-45 disabled:cursor-not-allowed px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-200"
                    >
                      Select City <i className="fa-solid fa-chevron-right ml-1"></i>
                    </button>
                  </div>
                  
                  <div className="relative w-full">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-[160px] overflow-y-auto border border-jb-border bg-white rounded-lg p-2 shadow-inner">
                      {filteredCities.length === 0 ? (
                        <>
                          <div className="col-span-full py-4 text-center text-xs text-jb-textMuted">No matches. Use "Other Indian City" option below</div>
                          <button 
                            onClick={() => { setSelectedCity("Other Indian City"); setCityQuery("Other Indian City"); }}
                            className="col-span-full border border-jb-border bg-jb-lightBg py-2 rounded-md text-xs font-semibold text-jb-textDark hover:border-jb-cyan"
                          >
                            Use 'Other Indian City'
                          </button>
                        </>
                      ) : (
                        filteredCities.map(city => (
                          <button
                            key={city}
                            onClick={() => { setSelectedCity(city); setCityQuery(city); }}
                            className={`p-2 text-[11px] md:text-xs text-left rounded-md transition-all truncate border flex items-center justify-between ${
                              city === selectedCity
                                ? 'border-jb-cyan bg-jb-darkBg text-jb-cyan font-bold shadow-sm' 
                                : 'border-jb-border bg-white hover:bg-jb-lightBg text-jb-textDark hover:border-jb-cyan'
                            }`}
                          >
                            <span>{city}</span>
                            {city === selectedCity && <i className="fa-solid fa-circle-check text-[9px] text-jb-cyan"></i>}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-jb-textMuted italic mt-1">💡 Scroll the grid or type keywords to quickly find Indian metros & smart cities.</p>
                </div>
              );
            }

            if (step.type === 'pincodeDropdown') {
              return (
                <div className="flex flex-col gap-3 w-full relative">
                  <div className="flex flex-col md:flex-row gap-2 w-full">
                    <div className="relative flex-1">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-jb-textMuted">
                        <i className="fa-solid fa-magnifying-glass text-xs"></i>
                      </span>
                      <input 
                        type="text" 
                        value={pinQuery}
                        onChange={(e) => setPinQuery(e.target.value)}
                        placeholder="Search Area or Pincode..." 
                        className="w-full border border-jb-border pl-9 pr-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-jb-cyan focus:border-transparent text-sm font-medium bg-jb-lightBg text-jb-textDark"
                      />
                    </div>
                    <button 
                      onClick={() => submitAnswer(selectedPin)}
                      disabled={!selectedPin}
                      className="bg-jb-cyan hover:bg-jb-cyanHover text-jb-darkBg disabled:opacity-45 disabled:cursor-not-allowed px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-200"
                    >
                      Confirm PIN <i className="fa-solid fa-chevron-right ml-1"></i>
                    </button>
                  </div>

                  <div className="relative w-full">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-[160px] overflow-y-auto border border-jb-border bg-white rounded-lg p-2 shadow-inner">
                      {displayedPincodes.length === 0 ? (
                        <div className="col-span-full py-4 text-center text-xs text-jb-textMuted">No matching area or PIN found.</div>
                      ) : (
                        displayedPincodes.map(item => {
                          const displayLabel = `${item.n} (${item.p})`;
                          const isSelected = displayLabel === selectedPin;
                          return (
                            <button
                              key={displayLabel}
                              onClick={() => { setSelectedPin(displayLabel); setPinQuery(displayLabel); }}
                              className={`p-2 text-[11px] md:text-xs text-left rounded-md transition-all truncate border flex items-center justify-between ${
                                isSelected
                                  ? 'border-jb-cyan bg-jb-darkBg text-jb-cyan font-bold shadow-sm' 
                                  : 'border-jb-border bg-white hover:bg-jb-lightBg text-jb-textDark hover:border-jb-cyan'
                              }`}
                            >
                              <span className="truncate" title={displayLabel}>{displayLabel}</span>
                              {isSelected && <i className="fa-solid fa-circle-check text-[9px] text-jb-cyan"></i>}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-jb-textMuted italic mt-1">💡 Type area name (e.g., "Abasana") or search directly by Pincode numbers.</p>
                </div>
              );
            }

            if (step.type === 'select') {
              return (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[220px] overflow-y-auto pr-1">
                  {step.options.map(option => (
                    <button
                      key={option}
                      onClick={() => submitAnswer(option)}
                      className="border border-jb-border bg-white hover:bg-jb-lightBg text-jb-textDark hover:text-jb-cyan text-xs font-semibold p-3 rounded-lg text-left transition-all duration-150 flex items-center justify-between group shadow-sm"
                    >
                      <span className="truncate pr-1">{option}</span>
                      <i className="fa-solid fa-arrow-right text-[9px] text-jb-textMuted opacity-40 group-hover:opacity-100 group-hover:text-jb-cyan transition-all"></i>
                    </button>
                  ))}
                </div>
              );
            }

            if (step.type === 'multiselect') {
              const handleConfirmChoices = () => {
                if (multiSelections.size === 0) {
                  setInputError("Please select at least one design service.");
                  setTimeout(() => setInputError(''), 2500);
                  return;
                }
                const serialized = Array.from(multiSelections).join(', ');
                submitAnswer(serialized);
              };

              return (
                <div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[180px] overflow-y-auto pr-1 relative">
                    {step.options.map(opt => {
                      const isSelected = multiSelections.has(opt);
                      return (
                        <button
                          key={opt}
                          onClick={() => toggleMultiSelect(opt)}
                          className={`border text-xs font-semibold p-3 rounded-lg text-left transition-all duration-150 flex items-center justify-between shadow-sm ${
                            isSelected
                              ? 'border-2 border-jb-cyan bg-jb-lightBg text-jb-textDark font-bold'
                              : 'border-jb-border bg-white text-jb-textDark'
                          }`}
                        >
                          <span className="truncate pr-1">{opt}</span>
                          <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${
                            isSelected 
                              ? 'bg-jb-cyan border-jb-cyan' 
                              : 'border-jb-border bg-jb-lightBg'
                          }`}>
                            <i className={`fa-solid fa-check text-[9px] text-white ${isSelected ? 'opacity-100' : 'opacity-0'}`}></i>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {inputError && (
                    <div className="absolute top-0 left-0 bg-red-100 text-red-800 text-xs px-4 py-2 w-full text-center font-bold animate-fade-up z-10">
                      {inputError}
                    </div>
                  )}
                  <div className="mt-3 pt-3 border-t border-jb-border flex justify-end">
                    <button 
                      onClick={handleConfirmChoices}
                      className="bg-jb-cyan hover:bg-jb-cyanHover text-jb-darkBg px-6 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-200"
                    >
                      Confirm Choices <i className="fa-solid fa-check ml-1"></i>
                    </button>
                  </div>
                </div>
              );
            }

            if (step.type === 'file') {
              return (
                <div className="flex flex-col gap-3">
                  <div className="border-2 border-dashed border-jb-border hover:border-jb-cyan rounded-xl p-5 bg-jb-lightBg text-center cursor-pointer transition-colors relative">
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*" 
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                    />
                    <i className="fa-solid fa-images text-jb-cyan text-2xl mb-2"></i>
                    <h5 className="text-xs font-bold text-jb-textDark">Drag space inspirations or browse local assets</h5>
                    <p className="text-[10px] text-jb-textMuted mt-1">Multi-upload ready (PNG, JPG, JPEG)</p>
                  </div>

                  {uploadedBase64s.length > 0 && (
                    <div id="file-thumbnails" className="flex flex-wrap gap-2 py-1">
                      {uploadedBase64s.map((src, idx) => (
                        <div 
                          key={idx} 
                          className="w-12 h-12 rounded-lg border border-jb-border bg-cover bg-center shadow-inner relative"
                          style={{ backgroundImage: `url('${src}')` }}
                        />
                      ))}
                    </div>
                  )}

                  {uploadedFiles.length > 0 && (
                    <button 
                      onClick={() => submitAnswer(`${uploadedFiles.length} visual asset(s) attached`, JSON.stringify(uploadedBase64s))}
                      className="w-full bg-jb-cyan hover:bg-jb-cyanHover text-jb-darkBg py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest mt-2 transition-all"
                    >
                      Upload Assets & Proceed
                    </button>
                  )}

                  <button 
                    onClick={() => submitAnswer('No inspiration files attached')}
                    className="w-full text-center py-2 text-xs font-semibold text-jb-textMuted hover:text-jb-cyan underline transition-all"
                  >
                    No inspiration reference - skip step
                  </button>
                </div>
              );
            }

            if (step.type === 'date') {
              const handleDateSubmit = () => {
                if (!dateInput) {
                  setInputError("Please select an available consultation date.");
                  setTimeout(() => setInputError(''), 2500);
                  return;
                }
                const parts = dateInput.split('-');
                const formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
                submitAnswer(formattedDate);
              };

              return (
                <div className="flex flex-col gap-2 w-full relative">
                  <div className="flex gap-2 w-full">
                    <input 
                      type="date" 
                      value={dateInput}
                      onChange={(e) => setDateInput(e.target.value)}
                      min={tomorrowDateStr()} 
                      className="flex-1 border border-jb-border px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-jb-cyan focus:border-transparent text-sm font-semibold bg-jb-lightBg text-jb-textDark"
                    />
                    <button 
                      onClick={handleDateSubmit}
                      className="bg-jb-cyan hover:bg-jb-cyanHover text-jb-darkBg px-6 py-3 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-200"
                    >
                      Continue <i className="fa-solid fa-calendar-day ml-1"></i>
                    </button>
                  </div>
                  {inputError && (
                    <div className="absolute bottom-0 left-0 bg-red-100 text-red-800 text-xs px-4 py-2 w-full text-center font-bold animate-fade-up">
                      {inputError}
                    </div>
                  )}
                </div>
              );
            }

            if (step.type === 'textarea') {
              return (
                <div className="flex flex-col gap-3 w-full">
                  <textarea 
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder="Provide details on architectural scope, key preferences or customized layouts..." 
                    rows="3" 
                    className="border border-jb-border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-jb-cyan focus:border-transparent text-sm font-medium w-full resize-none bg-jb-lightBg text-jb-textDark"
                  />
                  <div className="flex justify-between items-center">
                    <button 
                      onClick={() => submitAnswer('No additional insights added')}
                      className="text-xs font-semibold text-jb-textMuted hover:text-jb-cyan underline transition-all"
                    >
                      Skip notes
                    </button>
                    <button 
                      onClick={() => submitAnswer(notesInput.trim() || 'No additional insights added')}
                      className="bg-jb-cyan hover:bg-jb-cyanHover text-jb-darkBg px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all duration-200"
                    >
                      Finish Registry <i className="fa-solid fa-circle-check ml-1"></i>
                    </button>
                  </div>
                </div>
              );
            }

            return null;
          })()}
        </div>
      </div>

      {/* Fullscreen Admin Portal Panel */}
      <div 
        id="admin-panel" 
        className={`absolute inset-0 bg-jb-lightBg flex flex-col z-40 transform transition-transform duration-500 ease-in-out ${
          showAdminPanel ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Admin Dashboard Header */}
        <div className="p-4 md:p-6 bg-jb-darkBg text-white border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500/15 border border-amber-500/30 rounded-xl flex items-center justify-center text-amber-500">
              <i className="fa-solid fa-toolbox text-lg"></i>
            </div>
            <div>
              <h3 className="font-cinzel font-bold tracking-wider text-sm md:text-base text-white">JB Design Admin Portal</h3>
              <p className="text-[10px] text-jb-cyan tracking-widest uppercase">Lead Generation & Analytics Hub</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={exportCSV} 
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow transition-colors"
            >
              <i className="fa-solid fa-file-excel"></i> Export Sheet
            </button>
            <button 
              onClick={() => setShowAdminPanel(false)} 
              className="bg-white/10 hover:bg-white/20 text-white w-9 h-9 rounded-lg flex items-center justify-center transition-colors"
            >
              <i className="fa-solid fa-times"></i>
            </button>
          </div>
        </div>

        {/* Analytics Metric Cards & Table Row */}
        <div className="flex-1 p-4 md:p-6 overflow-y-auto space-y-6">
          {/* STATS COUNTERS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-jb-border shadow-sm">
              <p className="text-xs text-jb-textMuted font-medium uppercase tracking-wider">Total Leads</p>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-2xl md:text-3xl font-bold text-jb-darkBg">{totalLeads}</span>
                <span className="text-jb-cyan bg-jb-cyan/10 text-[10px] px-2 py-0.5 rounded font-bold">100% cloud</span>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-xl border border-jb-border shadow-sm">
              <p className="text-xs text-jb-textMuted font-medium uppercase tracking-wider">₹300 Site Visits</p>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-2xl md:text-3xl font-bold text-amber-600">{siteVisitsCount}</span>
                <span className="text-amber-600 bg-amber-500/10 text-[10px] px-2 py-0.5 rounded font-bold">Premium</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-jb-border shadow-sm">
              <p className="text-xs text-jb-textMuted font-medium uppercase tracking-wider">Turnkey Services</p>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-2xl md:text-3xl font-bold text-jb-cyan">{turnkeyCount}</span>
                <span className="text-jb-cyan bg-jb-cyan/10 text-[10px] px-2 py-0.5 rounded font-bold">Full Scope</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-jb-border shadow-sm">
              <p className="text-xs text-jb-textMuted font-medium uppercase tracking-wider">High Budget Pipeline</p>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-2xl md:text-3xl font-bold text-emerald-600">{highBudgetCount}</span>
                <span className="text-emerald-600 bg-emerald-500/10 text-[10px] px-2 py-0.5 rounded font-bold">₹10L+</span>
              </div>
            </div>
          </div>

          {/* SEARCH & FILTERS BAR */}
          <div className="bg-white p-6 rounded-xl border border-jb-border shadow-sm space-y-5">
            {/* Search Input Row */}
            <div className="relative w-full">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-jb-textMuted">
                <i className="fa-solid fa-magnifying-glass text-sm"></i>
              </span>
              <input 
                type="text" 
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Search leads by name, mobile number, city or services..." 
                className="w-full border border-jb-border pl-10 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-jb-cyan focus:border-transparent text-sm bg-jb-lightBg text-jb-textDark transition-all placeholder:text-slate-400 font-medium"
              />
            </div>

            {/* Dropdown Filters Grid */}
            <div className="border-t border-slate-100 pt-4">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-jb-textMuted mb-3 flex items-center gap-1.5">
                <i className="fa-solid fa-sliders text-jb-cyan"></i> Filter Pipeline by Metrics
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {/* Pincode Filter */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Pincode / Area</label>
                  <select 
                    value={filterPincode} 
                    onChange={(e) => setFilterPincode(e.target.value)}
                    className="w-full border border-jb-border p-2.5 rounded-lg text-xs bg-jb-lightBg text-jb-textDark focus:outline-none focus:ring-2 focus:ring-jb-cyan font-semibold transition-all"
                  >
                    <option value="">All Areas</option>
                    {uniquePincodes.map(pin => (
                      <option key={pin} value={pin}>{pin}</option>
                    ))}
                  </select>
                </div>

                {/* Bedrooms Filter */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Bedrooms</label>
                  <select 
                    value={filterBedrooms} 
                    onChange={(e) => setFilterBedrooms(e.target.value)}
                    className="w-full border border-jb-border p-2.5 rounded-lg text-xs bg-jb-lightBg text-jb-textDark focus:outline-none focus:ring-2 focus:ring-jb-cyan font-semibold transition-all"
                  >
                    <option value="">All Bedrooms</option>
                    <option value="1 BHK">1 BHK</option>
                    <option value="2 BHK">2 BHK</option>
                    <option value="3 BHK">3 BHK</option>
                    <option value="4 BHK">4 BHK</option>
                    <option value="5+ BHK">5+ BHK</option>
                    <option value="Not Applicable (Commercial)">Commercial</option>
                  </select>
                </div>

                {/* Property Type Filter */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Property Type</label>
                  <select 
                    value={filterPropertyType} 
                    onChange={(e) => setFilterPropertyType(e.target.value)}
                    className="w-full border border-jb-border p-2.5 rounded-lg text-xs bg-jb-lightBg text-jb-textDark focus:outline-none focus:ring-2 focus:ring-jb-cyan font-semibold transition-all"
                  >
                    <option value="">All Types</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Villa">Villa</option>
                    <option value="Independent House">Independent House</option>
                    <option value="Office">Office</option>
                    <option value="Retail Shop">Retail Shop</option>
                    <option value="Restaurant">Restaurant</option>
                    <option value="Hotel">Hotel</option>
                    <option value="Clinic">Clinic</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Site Visit Filter */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Site Visit Fee</label>
                  <select 
                    value={filterSiteVisit} 
                    onChange={(e) => setFilterSiteVisit(e.target.value)}
                    className="w-full border border-jb-border p-2.5 rounded-lg text-xs bg-jb-lightBg text-jb-textDark focus:outline-none focus:ring-2 focus:ring-jb-cyan font-semibold transition-all"
                  >
                    <option value="">All Site Visits</option>
                    <option value="Yes">Yes, scheduled (₹300)</option>
                    <option value="No">No site visit</option>
                  </select>
                </div>

                {/* Budget Filter */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Budget Range</label>
                  <select 
                    value={filterBudget} 
                    onChange={(e) => setFilterBudget(e.target.value)}
                    className="w-full border border-jb-border p-2.5 rounded-lg text-xs bg-jb-lightBg text-jb-textDark focus:outline-none focus:ring-2 focus:ring-jb-cyan font-semibold transition-all"
                  >
                    <option value="">All Budgets</option>
                    <option value="Under ₹3 Lakhs">Under ₹3 Lakhs</option>
                    <option value="₹3–5 Lakhs">₹3–5 Lakhs</option>
                    <option value="₹5–10 Lakhs">₹5–10 Lakhs</option>
                    <option value="₹10–20 Lakhs">₹10–20 Lakhs</option>
                    <option value="₹20–50 Lakhs">₹20–50 Lakhs</option>
                    <option value="₹50 Lakhs+">₹50 Lakhs+</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Sync Status Row */}
            <div className="text-xs text-jb-textMuted flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-100 pt-3 mt-1">
              <span className="flex items-center gap-1.5">
                <i className="fa-solid fa-circle-notch animate-spin text-jb-cyan text-[10px]"></i>
                Realtime database synchronization active.
              </span>
              <div className="flex items-center gap-2">
                {(adminSearch || filterBedrooms || filterPropertyType || filterSiteVisit || filterBudget || filterPincode) && (
                  <button 
                    onClick={() => {
                      setAdminSearch('');
                      setFilterBedrooms('');
                      setFilterPropertyType('');
                      setFilterSiteVisit('');
                      setFilterBudget('');
                      setFilterPincode('');
                    }}
                    className="text-jb-cyan hover:text-jb-cyanHover font-bold text-[11px] uppercase tracking-wider transition-all hover:underline mr-2"
                  >
                    Clear All Filters
                  </button>
                )}
                <span className="text-jb-darkBg font-bold bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg text-[11px] shadow-sm">
                  Showing <strong className="text-jb-cyan">{filteredLeads.length}</strong> of <strong className="text-slate-600">{totalLeads}</strong> total leads
                </span>
              </div>
            </div>
          </div>

          {/* DATA TABLE */}
          <div className="bg-white rounded-xl border border-jb-border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1200px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-jb-border text-jb-textMuted text-[10px] uppercase font-bold tracking-wider">
                    <th className="p-4">Submission Time</th>
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Mobile Number</th>
                    <th className="p-4">City</th>
                    <th className="p-4">Pincode / Area</th>
                    <th className="p-4">Property info</th>
                    <th className="p-4">Services Requested</th>
                    <th className="p-4">Budget Range</th>
                    <th className="p-4">Timeline</th>
                    <th className="p-4">Site Visit?</th>
                    <th className="p-4">Inspirations</th>
                    <th className="p-4">Meeting Details</th>
                    <th className="p-4">Notes</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-jb-border">
                  {filteredLeads.map((lead, idx) => {
                    const timeStr = lead.timestamp ? new Date(lead.timestamp).toLocaleString('en-IN', {
                      day: '2-digit', month: '2-digit', year: 'numeric',
                      hour: '2-digit', minute: '2-digit', hour12: true
                    }) : 'Just now';

                    const isPremiumVisit = lead.site_visit && lead.site_visit.includes('300');

                    return (
                      <tr key={lead.id || idx} className="hover:bg-slate-50 transition-colors duration-100 text-jb-textDark border-b border-jb-border">
                        <td className="p-4 whitespace-nowrap text-slate-500 font-medium">{timeStr}</td>
                        <td className="p-4 font-bold text-jb-darkBg">{lead.name}</td>
                        <td className="p-4 whitespace-nowrap font-semibold">{lead.mobile}</td>
                        <td className="p-4 font-medium">{lead.city}</td>
                        <td className="p-4 whitespace-nowrap font-mono text-slate-500">{lead.pincode}</td>
                        <td className="p-4">
                          <span className="block font-semibold text-jb-darkBg">{lead.property_type}</span>
                          <span className="block text-[10px] text-jb-textMuted">{lead.property_status} • {lead.property_size}</span>
                        </td>
                        <td className="p-4 max-w-xs truncate" title={lead.services}>{lead.services}</td>
                        <td className="p-4 whitespace-nowrap font-bold text-jb-cyan">{lead.budget}</td>
                        <td className="p-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-bold text-slate-600">{lead.timeline}</span>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          {isPremiumVisit ? (
                            <span className="bg-amber-100 text-amber-800 text-[10px] px-2.5 py-1 rounded-full font-bold border border-amber-200">
                              <i className="fa-solid fa-indian-rupee-sign text-[8px] mr-0.5"></i>300 Fee
                            </span>
                          ) : (
                            <span className="bg-slate-100 text-slate-600 text-[10px] px-2.5 py-1 rounded-full font-medium">No Visit</span>
                          )}
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          {(() => {
                            let images = [];
                            if (lead.inspiration && lead.inspiration.startsWith('[')) {
                              try {
                                images = JSON.parse(lead.inspiration);
                              } catch (e) {
                                console.error("JSON parse failed", e);
                              }
                            }
                            return images.length > 0 ? (
                              <div className="flex gap-1 overflow-x-auto max-w-[120px]">
                                {images.map((src, i) => (
                                  <button 
                                    key={i} 
                                    onClick={() => setActivePreviewImage(src)} 
                                    title="Click to view full image"
                                    className="focus:outline-none flex-shrink-0"
                                  >
                                    <img src={src} className="w-8 h-8 rounded border border-slate-200 object-cover hover:border-jb-cyan transition-all" />
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <span className="text-[10px] text-jb-textMuted">None</span>
                            );
                          })()}
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <span className="block font-semibold">{lead.meeting_mode}</span>
                          <span className="block text-[10px] text-jb-textMuted">{lead.meeting_date}</span>
                        </td>
                        <td className="p-4 max-w-xs truncate" title={lead.notes}>{lead.notes}</td>
                        <td className="p-4 text-center whitespace-nowrap">
                          <button 
                            onClick={() => handleDeleteLead(lead.id)}
                            title="Delete Lead"
                            className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center mx-auto transition-all duration-150"
                          >
                            <i className="fa-solid fa-trash-can text-sm"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filteredLeads.length === 0 && (
              <div className="py-12 text-center text-jb-textMuted text-xs">
                <i className="fa-regular fa-folder-open text-3xl text-slate-300 mb-2 block"></i>
                No prospective customer leads matched the criteria.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Password Modal for Admin Verification */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-jb-darkBg/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full mx-4 p-6 shadow-2xl border border-jb-border animate-fade-up">
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="fa-solid fa-shield-halved text-xl"></i>
              </div>
              <h4 className="font-cinzel font-bold text-md text-jb-darkBg tracking-wider">Authorization Required</h4>
              <p className="text-[11px] text-jb-textMuted mt-1">Please insert credentials to unlock admin table.</p>
            </div>

            <div className="space-y-4">
              <div>
                <input 
                  type="password" 
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') verifyPasscode(); }}
                  placeholder="Enter Access Code" 
                  className="w-full text-center border border-jb-border px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-jb-cyan text-sm font-semibold tracking-widest bg-jb-lightBg text-jb-textDark"
                  autoFocus
                />
              </div>
              {authError && (
                <p className="text-[11px] text-red-600 font-semibold text-center">
                  <i className="fa-solid fa-triangle-exclamation mr-1"></i> Passcode incorrect. Please try again.
                </p>
              )}
              <div className="flex gap-2 pt-2">
                <button 
                  onClick={() => setShowAuthModal(false)}
                  className="flex-1 border border-jb-border hover:bg-slate-50 text-jb-textDark py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={verifyPasscode}
                  className="flex-1 bg-jb-cyan hover:bg-jb-cyanHover text-jb-darkBg py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                >
                  Authenticate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IMAGE PREVIEW OVERLAY MODAL */}
      {activePreviewImage && (
        <div 
          className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-fade-up"
          onClick={() => setActivePreviewImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col items-center justify-center">
            <button 
              onClick={() => setActivePreviewImage(null)}
              className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white w-10 h-10 rounded-full flex items-center justify-center text-lg transition-colors border border-white/10 z-10"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
            <img 
              src={activePreviewImage} 
              alt="Reference Inspiration" 
              className="max-w-full max-h-[80vh] object-contain select-none"
              onClick={(e) => e.stopPropagation()} 
            />
            <div className="bg-black/60 py-3 px-6 text-white/70 text-xs font-semibold w-full text-center border-t border-white/10 select-none">
              Reference Design Inspiration • Click outside or press close to exit
            </div>
          </div>
        </div>
      )}

      {/* Custom Notification Popup Toast */}
      <div 
        id="toast-notif" 
        className={`fixed bottom-6 right-6 bg-jb-darkBg border border-slate-700 text-white text-xs py-3 px-5 rounded-xl flex items-center gap-3 shadow-2xl z-50 transform transition-all duration-300 ${
          toast.show ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'
        }`}
      >
        <i className={`fa-solid ${toast.type === 'warning' ? 'fa-triangle-exclamation text-amber-500' : 'fa-circle-check text-jb-cyan'} text-sm`} />
        <span>{toast.message}</span>
      </div>

    </div>
  );
}
