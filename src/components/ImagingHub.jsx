import { useState } from 'react';
import { Camera, Image as ImageIcon, LineChart, Target, Leaf } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

export default function ImagingHub() {
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);

  const runScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setScanned(true);
    }, 3000);
  };

  return (
    <div style={{ height: '100%', display: 'flex', gap: '2rem' }}>
      
      {/* Imaging Booth */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <div>
            <h2 className="text-gradient" style={{ margin: 0, fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Camera size={24} color="var(--primary)" /> Hyperspectral Imaging Booth
            </h2>
            <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>VNIR (400–1000 nm) and SWIR (1000–2500 nm)</p>
          </div>
        </div>

        <div className="glass-panel" style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
           <div style={{ flex: 1, background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
             
             {/* Target Plant */}
             <div style={{ opacity: scanning ? 0.3 : 1, transition: 'opacity 0.3s' }}>
                <Leaf size={100} color="#65a30d" />
             </div>

             {/* Scanning Animation Overlay */}
             {scanning && (
               <div className="animate-fade-in" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to bottom, transparent, rgba(139, 92, 246, 0.4), transparent)', backgroundSize: '100% 200%', animation: 'scan-line 1.5s linear infinite' }}>
                 <style>{`
                   @keyframes scan-line {
                     0% { background-position: 0 -100%; }
                     100% { background-position: 0 200%; }
                   }
                 `}</style>
               </div>
             )}
             
             {/* Crosshair */}
             <div style={{ position: 'absolute', color: 'rgba(255,255,255,0.2)', pointerEvents: 'none' }}>
                <Target size={300} strokeWidth={0.5} />
             </div>
           </div>

           <div style={{ padding: '1.5rem', display: 'flex', justifyContent: 'center', borderTop: '1px solid var(--border-light)' }}>
             <button className={`btn ${scanning ? 'btn-secondary' : 'btn-primary'}`} onClick={runScan} disabled={scanning}>
                <Camera size={18} /> {scanning ? 'Capturing Spectral Cube...' : 'Initialize Line-Scan'}
             </button>
           </div>
        </div>
      </div>

      {/* Analysis Panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
         <div className="glass-panel" style={{ flex: 1, padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <LineChart size={20} color="var(--accent)" /> Reflectance Signatures
            </h3>
            
            <div style={{ flex: 1, background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
               {scanned ? (
                 <div className="animate-fade-in" style={{ width: '100%', height: '100%', position: 'relative' }}>
                    {/* Mock Graph */}
                    <svg viewBox="0 0 100 50" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                       {/* Grid */}
                       <line x1="0" y1="50" x2="100" y2="50" stroke="var(--border-light)" />
                       <line x1="0" y1="0" x2="0" y2="50" stroke="var(--border-light)" />
                       
                       {/* Healthy Leaf (Green) */}
                       <path d="M0 45 Q 20 40, 40 10 T 70 5 T 100 5" fill="none" stroke="#22c55e" strokeWidth="1" />
                       
                       {/* Stressed Leaf (Red) */}
                       <path d="M0 45 Q 20 42, 35 25 T 60 15 T 100 20" fill="none" stroke="#ef4444" strokeWidth="1" strokeDasharray="2" />
                    </svg>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                       <span>400nm (Visible)</span>
                       <span>750nm (Red Edge)</span>
                       <span>1000nm (NIR)</span>
                    </div>
                 </div>
               ) : (
                 <div style={{ color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                   <ImageIcon size={48} opacity={0.2} />
                   <span>Awaiting scan data...</span>
                 </div>
               )}
            </div>

            {scanned && (
              <div className="animate-fade-in" style={{ marginTop: '1.5rem', background: 'rgba(139, 92, 246, 0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--accent)' }}>
                <h4 style={{ color: 'var(--accent)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Analysis Results</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                  Significant drop in Red Edge reflectance detected at ~700nm. This indicates severe chlorophyll degradation typical of viral systemic infection prior to visible symptoms.
                </p>
              </div>
            )}
         </div>
      </div>

    </div>
  );
}
