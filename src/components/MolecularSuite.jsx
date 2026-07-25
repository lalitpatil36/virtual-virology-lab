import { useState, useRef, useEffect } from 'react';
import { Play, Square, RefreshCw, AlertCircle } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

export default function MolecularSuite() {
  const { completeTask, logError } = useSimulation();
  
  // Simulation State
  const [heldItem, setHeldItem] = useState(null); // 'pipette'
  const [hasTip, setHasTip] = useState(false);
  const [pipetteFilled, setPipetteFilled] = useState(false);
  const [gelLoaded, setGelLoaded] = useState(false);
  const [gelRunning, setGelRunning] = useState(false);
  const [gelFinished, setGelFinished] = useState(false);

  // Mouse tracking for custom cursor
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const workbenchRef = useRef(null);

  const handleMouseMove = (e) => {
    if (workbenchRef.current) {
      const rect = workbenchRef.current.getBoundingClientRect();
      setMousePos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  const handleToolSelect = (tool) => {
    setHeldItem(heldItem === tool ? null : tool);
  };

  const handleTipBoxClick = () => {
    if (heldItem !== 'pipette') return;
    if (hasTip) {
      logError("Pipette already has a tip.");
      return;
    }
    setHasTip(true);
  };

  const handleSampleTubeClick = () => {
    if (heldItem !== 'pipette') return;
    if (!hasTip) {
      logError("Cannot aspirate without a sterile tip! Risk of contamination.");
      return;
    }
    if (pipetteFilled) return;
    setPipetteFilled(true);
  };

  const handleGelWellClick = () => {
    if (heldItem !== 'pipette') return;
    if (!pipetteFilled) {
      logError("Pipette is empty.");
      return;
    }
    if (gelLoaded) return;
    
    setPipetteFilled(false);
    setGelLoaded(true);
    completeTask('gel_loaded');
  };

  const handleTrashClick = () => {
    if (heldItem !== 'pipette') return;
    setHasTip(false);
    setPipetteFilled(false);
  };

  const runGel = () => {
    if (!gelLoaded) {
      logError("Cannot run gel without loading a sample.");
      return;
    }
    setGelRunning(true);
    setTimeout(() => {
      setGelRunning(false);
      setGelFinished(true);
    }, 4000);
  };

  const resetSim = () => {
    setHasTip(false);
    setPipetteFilled(false);
    setGelLoaded(false);
    setGelRunning(false);
    setGelFinished(false);
    setHeldItem(null);
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
      <div className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 className="text-gradient-accent" style={{ margin: 0, fontSize: '1.5rem' }}>Interactive Gel Electrophoresis</h2>
          <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Pick up the pipette and perform the protocol.</p>
        </div>
        <button className="btn-icon" onClick={resetSim} title="Reset Workbench"><RefreshCw size={20} /></button>
      </div>

      <div style={{ display: 'flex', gap: '2rem', flex: 1 }}>
        
        {/* Main Workbench Area with Mouse Tracking */}
        <div 
          ref={workbenchRef}
          className="glass-panel" 
          onMouseMove={handleMouseMove}
          style={{ 
            flex: 2, 
            position: 'relative', 
            overflow: 'hidden', 
            cursor: heldItem === 'pipette' ? 'none' : 'default',
            background: 'radial-gradient(circle at center, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 1) 100%)'
          }}
        >
          
          {/* Custom Cursor (Pipette) */}
          {heldItem === 'pipette' && (
            <div 
              style={{ 
                position: 'absolute', 
                left: mousePos.x, 
                top: mousePos.y, 
                pointerEvents: 'none', 
                zIndex: 100,
                transform: 'translate(-10px, -90px)', // Offset to make the tip point at cursor
                transition: 'transform 0.1s ease'
              }}
            >
               {/* Pipette Body SVG */}
               <svg width="40" height="120" viewBox="0 0 40 120" style={{ filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.5))' }}>
                 {/* Plunger */}
                 <rect x="15" y="0" width="10" height="15" fill="#e2e8f0" rx="2" />
                 {/* Handle */}
                 <rect x="10" y="15" width="20" height="40" fill="#f1f5f9" rx="4" />
                 {/* Shaft */}
                 <path d="M12 55 L28 55 L25 100 L15 100 Z" fill="#cbd5e1" />
                 {/* Tip Attachment */}
                 <rect x="16" y="100" width="8" height="5" fill="#64748b" />
                 
                 {/* Attached Tip (Conditional) */}
                 {hasTip && (
                   <g>
                     {/* Tip Body */}
                     <path d="M14 105 L26 105 L21 130 L19 130 Z" fill="rgba(255,255,255,0.7)" stroke="#cbd5e1" strokeWidth="1" />
                     {/* Liquid Fill (Conditional) */}
                     {pipetteFilled && (
                       <path d="M17 115 L23 115 L21 128 L19 128 Z" fill="#3b82f6" />
                     )}
                   </g>
                 )}
               </svg>
            </div>
          )}

          {/* Workbench Elements */}
          <div style={{ position: 'absolute', inset: '2rem', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
            
            {/* Tip Box */}
            <div 
              onClick={handleTipBoxClick}
              className="interactive-target"
              style={{ 
                width: '120px', height: '120px', 
                background: 'rgba(255,255,255,0.05)', 
                border: '2px solid rgba(255,255,255,0.2)', 
                borderRadius: '8px',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                cursor: heldItem === 'pipette' ? 'none' : 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {/* Rack of tips SVG */}
              <svg width="80" height="60" viewBox="0 0 80 60">
                <rect x="0" y="20" width="80" height="40" fill="#334155" rx="4" />
                <path d="M0 20 L10 0 L70 0 L80 20 Z" fill="#475569" />
                {/* Draw some tips inside */}
                {[20, 40, 60].map(x => (
                  <path key={x} d={`M${x-5} 5 L${x+5} 5 L${x+2} 25 L${x-2} 25 Z`} fill="rgba(255,255,255,0.8)" />
                ))}
              </svg>
              <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>200µL Tips</div>
            </div>

            {/* Sample Tube Rack */}
            <div 
              onClick={handleSampleTubeClick}
              className="interactive-target"
              style={{ 
                width: '120px', height: '140px', 
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end',
                cursor: heldItem === 'pipette' ? 'none' : 'pointer',
              }}
            >
              {/* Eppendorf Tube SVG */}
              <svg width="40" height="80" viewBox="0 0 40 80" style={{ filter: 'drop-shadow(0 5px 10px rgba(0,0,0,0.5))' }}>
                {/* Tube Body */}
                <path d="M5 20 L35 20 L30 70 Q20 80 10 70 Z" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
                {/* Liquid inside */}
                <path d="M8 40 L32 40 L29 68 Q20 75 11 68 Z" fill="#3b82f6" opacity={pipetteFilled ? 0.3 : 0.8} transition="all 0.3s" />
                {/* Cap (Open) */}
                <path d="M5 20 L0 10 L15 5 Z" fill="rgba(255,255,255,0.3)" />
                {/* Tube Rack Base */}
                <rect x="-20" y="65" width="80" height="15" fill="#1e293b" rx="2" />
              </svg>
              <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>DNA + Dye</div>
            </div>

            {/* Gel Tank */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div 
                style={{ 
                  width: '240px', height: '180px', 
                  background: 'rgba(0,0,0,0.4)', 
                  border: '3px solid rgba(255,255,255,0.1)', 
                  borderRadius: '12px',
                  position: 'relative',
                  display: 'flex', justifyContent: 'center',
                  boxShadow: 'inset 0 0 20px rgba(0,0,0,0.8)'
                }}
              >
                {/* Buffer Liquid */}
                <div style={{ position: 'absolute', inset: '10px', background: 'rgba(56, 189, 248, 0.1)', borderRadius: '4px' }}></div>
                
                {/* Agarose Gel */}
                <div style={{ position: 'absolute', top: '20px', bottom: '20px', left: '30px', right: '30px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px' }}>
                  
                  {/* Wells */}
                  <div style={{ display: 'flex', justifyContent: 'space-around', paddingTop: '15px' }}>
                    {[0, 1, 2, 3].map(wellIndex => (
                      <div 
                        key={wellIndex}
                        onClick={wellIndex === 1 ? handleGelWellClick : undefined}
                        className={wellIndex === 1 ? "interactive-target" : ""}
                        style={{ 
                          width: '25px', height: '10px', 
                          background: (wellIndex === 1 && gelLoaded) ? '#3b82f6' : 'rgba(0,0,0,0.6)', 
                          border: '1px solid rgba(255,255,255,0.2)',
                          cursor: (wellIndex === 1) ? (heldItem === 'pipette' ? 'none' : 'pointer') : 'default',
                          transition: 'all 0.3s'
                        }}
                      ></div>
                    ))}
                  </div>

                  {/* Migrating Bands */}
                  {(gelRunning || gelFinished) && gelLoaded && (
                    <div style={{ position: 'absolute', left: '33%', width: '25px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div style={{ width: '100%', height: '4px', background: '#3b82f6', borderRadius: '2px', animation: gelRunning ? 'migrate1 4s forwards linear' : 'none', transform: gelFinished ? 'translateY(100px)' : 'none' }}></div>
                      <div style={{ width: '100%', height: '4px', background: '#3b82f6', borderRadius: '2px', animation: gelRunning ? 'migrate2 4s forwards linear' : 'none', transform: gelFinished ? 'translateY(60px)' : 'none' }}></div>
                      <style>{`
                        @keyframes migrate1 { from { transform: translateY(0); } to { transform: translateY(100px); } }
                        @keyframes migrate2 { from { transform: translateY(0); } to { transform: translateY(60px); } }
                        
                        .interactive-target:hover {
                           filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.5));
                           border-color: var(--primary) !important;
                        }
                      `}</style>
                    </div>
                  )}
                </div>

                {/* Electrodes */}
                <div style={{ position: 'absolute', top: '10px', left: '10px', bottom: '10px', width: '4px', background: '#ef4444' }}></div> {/* Anode + */}
                <div style={{ position: 'absolute', top: '10px', right: '10px', bottom: '10px', width: '4px', background: '#000000' }}></div> {/* Cathode - */}
              </div>

              {/* Power Supply */}
              <div style={{ marginTop: '1rem', background: '#0f172a', padding: '0.75rem 1.5rem', borderRadius: '8px', border: '1px solid #334155', display: 'flex', alignItems: 'center', gap: '2rem' }}>
                 <div style={{ fontSize: '1.2rem', fontFamily: 'monospace', color: gelRunning ? '#fca5a5' : '#94a3b8' }}>110 V</div>
                 <button className={`btn-icon ${gelRunning ? 'busy' : ''}`} onClick={runGel} disabled={gelRunning || gelFinished}>
                   {gelRunning ? <Square color="#ef4444" /> : <Play color="#22c55e" />}
                 </button>
              </div>
            </div>

          </div>

          {/* Waste Bin */}
          <div 
            onClick={handleTrashClick}
            className="interactive-target"
            style={{ 
              position: 'absolute', bottom: '2rem', right: '2rem',
              width: '80px', height: '100px',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '2px dashed rgba(239, 68, 68, 0.5)',
              borderRadius: '8px 8px 4px 4px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              cursor: heldItem === 'pipette' ? 'none' : 'pointer'
            }}
          >
            <AlertCircle size={24} color="#ef4444" opacity={0.5} />
            <div style={{ fontSize: '0.7rem', color: '#ef4444', marginTop: '0.5rem', opacity: 0.8 }}>Biohazard Waste</div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ width: '250px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div className="glass-panel" style={{ padding: '1.5rem', flex: 1 }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1rem' }}>Equipment</h3>
            
            <button 
              className={`btn ${heldItem === 'pipette' ? 'btn-primary' : 'btn-secondary'}`} 
              style={{ width: '100%', justifyContent: 'center', height: '60px' }}
              onClick={() => handleToolSelect('pipette')}
            >
               {heldItem === 'pipette' ? 'Put Down Pipette' : 'Pick Up Pipette'}
            </button>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1rem', textAlign: 'center' }}>
              Click to equip the P200 Micropipette. Move it over targets to interact.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)' }}>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--secondary)', marginBottom: '0.5rem' }}>Protocol Steps</h4>
            <ol style={{ fontSize: '0.75rem', paddingLeft: '1.2rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <li style={{ color: hasTip ? 'var(--text-main)' : 'inherit', textDecoration: hasTip ? 'line-through' : 'none' }}>Attach sterile tip</li>
              <li style={{ color: pipetteFilled ? 'var(--text-main)' : 'inherit', textDecoration: pipetteFilled ? 'line-through' : 'none' }}>Aspirate DNA sample</li>
              <li style={{ color: gelLoaded ? 'var(--text-main)' : 'inherit', textDecoration: gelLoaded ? 'line-through' : 'none' }}>Dispense into Gel Well</li>
              <li style={{ color: gelFinished ? 'var(--text-main)' : 'inherit', textDecoration: gelFinished ? 'line-through' : 'none' }}>Run Electrophoresis (110V)</li>
            </ol>
          </div>

        </div>

      </div>

    </div>
  );
}
