import { useState, useEffect } from 'react';

export default function MachineInterface({ machineType, onClose, onComplete }) {
  if (machineType === 'thermocycler') {
    return <ThermocyclerUI onClose={onClose} onComplete={onComplete} />;
  }
  if (machineType === 'qpcr_machine') {
    return <QPCRUI onClose={onClose} onComplete={onComplete} />;
  }
  if (machineType === 'gel_doc') {
    return <GelDocUI onClose={onClose} onComplete={onComplete} />;
  }
  return null;
}

function ThermocyclerUI({ onClose, onComplete }) {
  const [step, setStep] = useState(0); // 0: setup, 1: running, 2: complete
  const [temps, setTemps] = useState({ denature: 95, anneal: 55, extend: 72 });
  
  const handleStart = () => {
    setStep(1);
    setTimeout(() => setStep(2), 3000); // simulate run
  };

  return (
    <div className="modal-overlay">
      <div className="machine-modal">
        <div className="machine-header">
           <h3>PCR Thermocycler Interface</h3>
           <button onClick={onClose} className="btn-close">X</button>
        </div>
        <div className="machine-body">
           {step === 0 && (
             <div className="animate-fade-in">
               <p>Set thermal cycling parameters:</p>
               <div className="input-group">
                 <label>Denaturation Temp (°C)</label>
                 <input type="number" value={temps.denature} onChange={e => setTemps({...temps, denature: e.target.value})} />
               </div>
               <div className="input-group">
                 <label>Annealing Temp (°C)</label>
                 <input type="number" value={temps.anneal} onChange={e => setTemps({...temps, anneal: e.target.value})} />
               </div>
               <div className="input-group">
                 <label>Extension Temp (°C)</label>
                 <input type="number" value={temps.extend} onChange={e => setTemps({...temps, extend: e.target.value})} />
               </div>
               <button onClick={handleStart} className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }}>START RUN</button>
             </div>
           )}
           {step === 1 && (
             <div className="animate-fade-in" style={{ textAlign: 'center', padding: '2rem' }}>
               <h2 style={{ color: '#ef4444' }} className="blink">CYCLING...</h2>
               <p>Current: {temps.denature}°C</p>
             </div>
           )}
           {step === 2 && (
             <div className="animate-fade-in" style={{ textAlign: 'center', padding: '2rem' }}>
               <h2 style={{ color: '#22c55e' }}>RUN COMPLETE</h2>
               <button onClick={onComplete} className="btn btn-primary">Remove Samples</button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}

function QPCRUI({ onClose, onComplete }) {
  const [activeTab, setActiveTab] = useState('setup'); // setup, run, analysis, export, tutorial
  const [cycle, setCycle] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  
  // Simulated data for 3 samples: Target (High Viral Load), Target (Low Viral Load), Reference Gene (Actin)
  const MAX_CYCLES = 40;
  
  const generateCurve = (ct, baseFluorescence = 100, maxFluorescence = 10000) => {
    const data = [];
    for (let i = 1; i <= MAX_CYCLES; i++) {
      // Sigmoidal amplification curve
      const y = baseFluorescence + (maxFluorescence - baseFluorescence) / (1 + Math.exp(-0.8 * (i - ct)));
      // Add a little noise
      const noise = (Math.random() - 0.5) * 50;
      data.push(Math.max(0, y + noise));
    }
    return data;
  };

  const [curves] = useState([
    { id: 'Target (High)', color: '#ef4444', data: generateCurve(18), ct: 18.2 },
    { id: 'Target (Low)', color: '#f97316', data: generateCurve(28), ct: 28.5 },
    { id: 'Reference (Actin)', color: '#3b82f6', data: generateCurve(22), ct: 22.1 },
    { id: 'NTC', color: '#64748b', data: generateCurve(45, 100, 200), ct: 'Undetermined' }
  ]);

  useEffect(() => {
    let interval;
    if (isRunning && cycle < MAX_CYCLES) {
      interval = setInterval(() => {
        setCycle(c => c + 1);
      }, 200); // 200ms per cycle = 8 seconds total run
    } else if (cycle >= MAX_CYCLES) {
      setIsRunning(false);
      if (activeTab === 'run') setActiveTab('analysis');
    }
    return () => clearInterval(interval);
  }, [isRunning, cycle, activeTab]);

  const handleStart = () => {
    setActiveTab('run');
    setCycle(0);
    setIsRunning(true);
  };

  const handleExportCSV = () => {
    let csvContent = "Cycle,";
    curves.forEach(c => csvContent += `${c.id},`);
    csvContent += "\\n";

    for (let i = 0; i < MAX_CYCLES; i++) {
      csvContent += `${i + 1},`;
      curves.forEach(c => {
        csvContent += `${c.data[i].toFixed(2)},`;
      });
      csvContent += "\\n";
    }

    csvContent += "\\nSample,CT Value\\n";
    curves.forEach(c => {
      csvContent += `${c.id},${c.ct}\\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "quantstudio_export_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="modal-overlay">
      <div className="machine-modal" style={{ width: '800px', maxWidth: '95vw', background: '#1e293b', color: 'white' }}>
        <div className="machine-header" style={{ background: '#0f172a', borderBottom: '1px solid #334155' }}>
           <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
             <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: isRunning ? '#22c55e' : '#3b82f6', boxShadow: isRunning ? '0 0 10px #22c55e' : 'none' }}></div>
             QuantStudio™ Real-Time PCR System
           </h3>
           <button onClick={onClose} className="btn-close">X</button>
        </div>
        
        <div style={{ display: 'flex', borderBottom: '1px solid #334155', background: '#1e293b' }}>
          {['setup', 'run', 'analysis', 'export', 'tutorial'].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                flex: 1, padding: '1rem', background: 'transparent', border: 'none', color: activeTab === tab ? '#38bdf8' : '#94a3b8',
                borderBottom: activeTab === tab ? '2px solid #38bdf8' : '2px solid transparent', cursor: 'pointer', textTransform: 'uppercase', fontWeight: 'bold'
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="machine-body" style={{ height: '400px', overflowY: 'auto', background: '#0f172a' }}>
           
           {activeTab === 'setup' && (
             <div className="animate-fade-in" style={{ padding: '1rem' }}>
               <h4 style={{ color: '#e2e8f0' }}>Thermal Profile</h4>
               <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                 <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px', flex: 1, border: '1px solid #334155' }}>Hold: 95°C, 10:00</div>
                 <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px', flex: 2, border: '1px solid #334155', display: 'flex', flexDirection: 'column' }}>
                    <span>40 Cycles:</span>
                    <span style={{ color: '#ef4444' }}>95°C, 00:15</span>
                    <span style={{ color: '#38bdf8' }}>60°C, 01:00 (Data Collection)</span>
                 </div>
                 <div style={{ background: '#1e293b', padding: '1rem', borderRadius: '8px', flex: 1, border: '1px solid #334155' }}>Melt Curve</div>
               </div>
               <button onClick={handleStart} className="btn btn-primary" style={{ width: '100%', fontSize: '1.2rem', padding: '1rem' }} disabled={isRunning || cycle === MAX_CYCLES}>
                 {isRunning ? 'RUNNING...' : cycle === MAX_CYCLES ? 'RUN COMPLETE' : 'START RUN'}
               </button>
             </div>
           )}

           {activeTab === 'run' && (
             <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                 <h4 style={{ margin: 0, color: '#e2e8f0' }}>Amplification Plot (ΔRn vs Cycle)</h4>
                 <span style={{ color: '#38bdf8', fontWeight: 'bold' }}>Cycle: {cycle} / {MAX_CYCLES}</span>
               </div>
               
               {/* Live Graph Area */}
               <div style={{ flex: 1, background: '#1e293b', borderRadius: '8px', border: '1px solid #334155', position: 'relative', overflow: 'hidden' }}>
                 {/* Grid Lines */}
                 <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '10% 20%', opacity: 0.5 }}></div>
                 
                 <svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, transform: 'scaleY(-1)' }}>
                   {curves.map((curve, idx) => {
                     // Generate path string for points up to current cycle
                     const points = curve.data.slice(0, cycle).map((y, x) => `${(x / MAX_CYCLES) * 100},${(y / 10000) * 100}`).join(' L ');
                     if (!points) return null;
                     return (
                       <path key={idx} d={`M 0,0 L ${points}`} fill="none" stroke={curve.color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
                     );
                   })}
                 </svg>
               </div>
             </div>
           )}

           {activeTab === 'analysis' && (
             <div className="animate-fade-in" style={{ display: 'flex', gap: '2rem', height: '100%' }}>
               <div style={{ flex: 2, background: '#1e293b', borderRadius: '8px', border: '1px solid #334155', position: 'relative' }}>
                 {/* Final Graph */}
                 <svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, transform: 'scaleY(-1)' }}>
                   {curves.map((curve, idx) => {
                     const points = curve.data.map((y, x) => `${(x / MAX_CYCLES) * 100},${(y / 10000) * 100}`).join(' L ');
                     return <path key={idx} d={`M 0,0 L ${points}`} fill="none" stroke={curve.color} strokeWidth="2" vectorEffect="non-scaling-stroke" />;
                   })}
                   {/* Threshold Line */}
                   <line x1="0" y1="5" x2="100" y2="5" stroke="#22c55e" strokeWidth="2" strokeDasharray="5,5" vectorEffect="non-scaling-stroke" />
                 </svg>
                 <div style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.5)', padding: '0.5rem', borderRadius: '4px' }}>
                   {curves.map(c => <div key={c.id} style={{ color: c.color, fontSize: '0.8rem' }}>■ {c.id}</div>)}
                   <div style={{ color: '#22c55e', fontSize: '0.8rem' }}>-- Threshold</div>
                 </div>
               </div>
               
               <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                 <h4 style={{ marginTop: 0, color: '#e2e8f0' }}>Results Table</h4>
                 <div style={{ flex: 1, background: '#1e293b', borderRadius: '8px', border: '1px solid #334155', padding: '1rem', overflowY: 'auto' }}>
                    <table style={{ width: '100%', fontSize: '0.9rem', textAlign: 'left', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid #475569', color: '#94a3b8' }}>
                          <th style={{ paddingBottom: '0.5rem' }}>Sample</th>
                          <th style={{ paddingBottom: '0.5rem' }}>CT</th>
                        </tr>
                      </thead>
                      <tbody>
                        {curves.map(c => (
                          <tr key={c.id} style={{ borderBottom: '1px solid #334155' }}>
                            <td style={{ padding: '0.75rem 0', color: c.color }}>{c.id}</td>
                            <td style={{ padding: '0.75rem 0' }}>{cycle === MAX_CYCLES ? c.ct : '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                 </div>
                 {cycle === MAX_CYCLES && (
                   <button onClick={onComplete} className="btn btn-primary" style={{ marginTop: '1rem' }}>Complete Protocol Step</button>
                 )}
               </div>
             </div>
           )}

           {activeTab === 'export' && (
             <div className="animate-fade-in" style={{ padding: '2rem', textAlign: 'center' }}>
               <h2 style={{ color: '#e2e8f0' }}>Export Run Data</h2>
               <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>Download the raw fluorescence values (ΔRn) and calculated CT values as a .CSV file for analysis in Excel or statistical software.</p>
               <button onClick={handleExportCSV} className="btn btn-primary" style={{ fontSize: '1.2rem', padding: '1rem 3rem' }} disabled={cycle !== MAX_CYCLES}>
                 {cycle !== MAX_CYCLES ? 'RUN MUST COMPLETE FIRST' : 'DOWNLOAD CSV DATA'}
               </button>
             </div>
           )}

           {activeTab === 'tutorial' && (
             <div className="animate-fade-in" style={{ padding: '1rem', color: '#cbd5e1', lineHeight: '1.6' }}>
               <h3 style={{ color: '#38bdf8', marginTop: 0 }}>Data Analysis Guide: Relative Quantification (ΔΔCT)</h3>
               <p>In virology, we often want to know if a viral infection causes a host gene to be upregulated (expressed more) or downregulated (expressed less).</p>
               
               <h4 style={{ color: '#e2e8f0' }}>Step 1: Calculate ΔCT (Normalize to Housekeeping Gene)</h4>
               <p>First, normalize your target gene against a reference (housekeeping) gene like Actin that stays constant.</p>
               <pre style={{ background: '#1e293b', padding: '1rem', borderRadius: '4px', border: '1px solid #334155' }}>
                 ΔCT = CT(Target) - CT(Reference)
               </pre>

               <h4 style={{ color: '#e2e8f0' }}>Step 2: Calculate ΔΔCT (Compare to Control)</h4>
               <p>Next, compare the normalized expression of your infected sample to a healthy control (mock) sample.</p>
               <pre style={{ background: '#1e293b', padding: '1rem', borderRadius: '4px', border: '1px solid #334155' }}>
                 ΔΔCT = ΔCT(Infected) - ΔCT(Control)
               </pre>

               <h4 style={{ color: '#e2e8f0' }}>Step 3: Calculate Fold Change</h4>
               <p>Because each PCR cycle doubles the DNA, you calculate the exponential fold change.</p>
               <pre style={{ background: '#1e293b', padding: '1rem', borderRadius: '4px', border: '1px solid #334155', color: '#22c55e', fontWeight: 'bold' }}>
                 Fold Change = 2^(-ΔΔCT)
               </pre>
               <p>Example: If the Fold Change is 4, it means the target gene is expressed 4 times higher in the infected plant than in the healthy plant!</p>
             </div>
           )}

        </div>
      </div>
    </div>
  );
}

function GelDocUI({ onClose, onComplete }) {
  const [doorOpen, setDoorOpen] = useState(true);
  const [uvOn, setUvOn] = useState(false);
  const [captured, setCaptured] = useState(false);

  const handleCapture = () => {
    setCaptured(true);
    setTimeout(() => onComplete(), 2000);
  };

  return (
    <div className="modal-overlay">
      <div className="machine-modal" style={{ background: '#0f172a', color: 'white' }}>
        <div className="machine-header" style={{ background: '#1e293b', borderBottom: '1px solid #334155' }}>
           <h3 style={{ color: 'white' }}>Gel Documentation System</h3>
           <button onClick={onClose} className="btn-close" style={{ color: 'white' }}>X</button>
        </div>
        <div className="machine-body" style={{ textAlign: 'center' }}>
           <div style={{ 
             width: '200px', height: '150px', margin: '0 auto 1rem auto', 
             background: uvOn ? 'rgba(168, 85, 247, 0.2)' : '#1e293b', 
             border: '2px solid #334155', position: 'relative' 
           }}>
             {uvOn && !doorOpen && (
               <div className="animate-fade-in" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                 {/* Glowing DNA bands */}
                 <div style={{ width: '30px', height: '4px', background: '#d8b4fe', boxShadow: '0 0 10px #d8b4fe', marginBottom: '20px' }}></div>
                 <div style={{ width: '30px', height: '4px', background: '#d8b4fe', boxShadow: '0 0 10px #d8b4fe' }}></div>
               </div>
             )}
             {doorOpen && <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Door Open</div>}
           </div>

           <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: '1rem' }}>
             <button onClick={() => setDoorOpen(!doorOpen)} className="btn btn-secondary">{doorOpen ? 'Close Door' : 'Open Door'}</button>
             <button 
               onClick={() => setUvOn(!uvOn)} 
               disabled={doorOpen}
               className="btn" 
               style={{ background: uvOn ? '#a855f7' : '#475569', color: 'white' }}
             >
               UV Illuminator (302nm)
             </button>
           </div>
           
           <button 
             onClick={handleCapture} 
             disabled={!uvOn || doorOpen || captured}
             className="btn btn-primary" 
             style={{ width: '100%' }}
           >
             {captured ? 'IMAGE CAPTURED' : 'CAPTURE IMAGE'}
           </button>
        </div>
      </div>
      <style>{`
        .modal-overlay {
          position: fixed; top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(15, 23, 42, 0.8); z-index: 9999;
          display: flex; align-items: center; justify-content: center;
          backdrop-filter: blur(4px);
        }
        .machine-modal {
          background: white; border-radius: 12px; width: 450px; max-width: 90%;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          overflow: hidden;
          animation: slide-up 0.3s ease-out;
        }
        @keyframes slide-up {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .machine-header {
          background: #3b82f6; color: white; padding: 1.25rem 1.5rem;
          display: flex; justify-content: space-between; align-items: center;
        }
        .machine-header h3 { margin: 0; font-size: 1.25rem; font-weight: 600; }
        .btn-close { 
          background: rgba(255,255,255,0.2); border: none; color: white; 
          width: 32px; height: 32px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.2rem; cursor: pointer; transition: background 0.2s;
        }
        .btn-close:hover { background: rgba(255,255,255,0.3); }
        .machine-body { padding: 1.5rem; }
        .input-group { 
          display: flex; justify-content: space-between; align-items: center; 
          margin-bottom: 1rem; padding: 0.5rem; background: #f8fafc; border-radius: 8px;
        }
        .input-group label { font-weight: 500; color: #334155; }
        .input-group input { 
          width: 80px; padding: 0.5rem; border: 1px solid #cbd5e1; 
          border-radius: 6px; font-family: monospace; font-size: 1rem; text-align: center;
        }
        .input-group input:focus { outline: 2px solid #3b82f6; border-color: transparent; }
        .blink { animation: blinker 1s linear infinite; }
        @keyframes blinker { 50% { opacity: 0; } }
        .draw-path { stroke-dasharray: 200; stroke-dashoffset: 200; animation: draw 2s forwards ease-in-out; }
        @keyframes draw { to { stroke-dashoffset: 0; } }
      `}</style>
    </div>
  );
}
