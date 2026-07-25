import { useState, useRef, useEffect } from 'react';
import { Pipette, Play, CheckCircle, RefreshCw, Hand, Lightbulb, AlertCircle } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';
import { PROTOCOLS } from '../data/protocols';
import MachineInterface from './MachineInterface';

export default function ProtocolEngine({ protocolId, onExit }) {
  const protocol = PROTOCOLS[protocolId];
  const { logError } = useSimulation();

  // Engine State
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [itemState, setItemState] = useState('empty');
  
  // Custom Cursor & Tool State
  const [heldItem, setHeldItem] = useState(null); // 'pipette', 'hand'
  const [pipetteHasTip, setPipetteHasTip] = useState(false);
  
  // Animation/Feedback State
  const [activeAnimation, setActiveAnimation] = useState(null); // targetId that is animating
  const [activeMachineModal, setActiveMachineModal] = useState(null);
  
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const workbenchRef = useRef(null);

  const handleMouseMove = (e) => {
    if (workbenchRef.current) {
      const rect = workbenchRef.current.getBoundingClientRect();
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  };

  const handleToolSelect = (tool) => {
    if (heldItem === tool) {
      setHeldItem(null);
    } else {
      setHeldItem(tool);
    }
  };

  const handleTipBoxClick = (e) => {
    e.stopPropagation();
    if (heldItem !== 'pipette') {
      logError("Hint: You must equip the P200 Micropipette first from the right sidebar before attaching a tip.");
      return;
    }
    if (pipetteHasTip) {
      logError("Pipette already has a tip attached.");
      return;
    }
    // Success - Attach Tip
    setPipetteHasTip(true);
    setActiveAnimation('tip_box');
    setTimeout(() => setActiveAnimation(null), 500);
  };

  const handleWasteClick = (e) => {
    e.stopPropagation();
    if (heldItem !== 'pipette') return;
    if (!pipetteHasTip) return;
    setPipetteHasTip(false);
  };

  const completeStep = (step) => {
    setActiveAnimation(step.target);
    setTimeout(() => {
      setActiveAnimation(null);
      setItemState(step.nextState);
      setCurrentStepIndex(currentStepIndex + 1);
      
      // Auto-eject tip after successful pipetting step to enforce realism
      if (step.tool === 'pipette') {
         setPipetteHasTip(false);
      }
    }, 1000);
  };

  const executeTarget = (targetId) => {
    const currentStep = protocol.steps[currentStepIndex];
    if (!currentStep) return;

    if (heldItem !== currentStep.tool) {
      logError(`Incorrect tool. Hint: Pick up the ${currentStep.tool === 'pipette' ? 'Micropipette' : 'Hand Tool'} for this step.`);
      return;
    }
    
    // If pipetting, strictly enforce tip usage
    if (currentStep.tool === 'pipette') {
      if (!pipetteHasTip) {
        logError("Contamination Risk! You must attach a sterile tip from the Tip Box first.");
        return;
      }
    }

    if (targetId !== currentStep.target) {
      logError(`Incorrect target. You need to interact with the ${currentStep.target.replace('_', ' ')}.`);
      return;
    }

    if (itemState !== currentStep.validState) {
      logError(`Cannot perform action. The sample is not in the correct state.`);
      return;
    }

    // Complex machines trigger a modal instead of completing instantly
    if (['thermocycler', 'qpcr_machine', 'gel_doc'].includes(currentStep.target)) {
      setActiveMachineModal(currentStep.target);
      return; // Do not complete step yet
    }

    // Standard completion
    completeStep(currentStep);
  };

  const resetProtocol = () => {
    setCurrentStepIndex(0);
    setItemState('empty');
    setHeldItem(null);
    setPipetteHasTip(false);
  };

  if (!protocol) return <div>Protocol not found.</div>;

  const isComplete = currentStepIndex >= protocol.steps.length;
  const currentStep = protocol.steps[currentStepIndex];
  
  // Determine if protocol uses a pipette so we can render Tip Box & Waste
  const usesPipette = protocol.equipment.includes('pipette');

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <div className="glass-panel" style={{ borderRadius: 0, border: 'none', borderBottom: '1px solid var(--border-light)', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--primary)', fontWeight: 700 }}>{protocol.name}</h2>
          <p style={{ fontSize: '0.85rem', marginTop: '0.25rem', color: 'var(--text-muted)' }}>{protocol.description}</p>
        </div>
        
        {/* Active Guidance Banner */}
        {!isComplete && currentStep && (
          <div style={{ background: 'var(--bg-dark)', border: '1px solid var(--primary)', padding: '0.75rem 1.5rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '0.75rem', boxShadow: '0 4px 6px rgba(59,130,246,0.1)' }}>
            <Lightbulb size={20} color="var(--warning)" />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 'bold', textTransform: 'uppercase' }}>Next Step Guide</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>
                {!heldItem 
                  ? `Equip the ${currentStep.tool === 'pipette' ? 'P200 Micropipette' : 'Hand Tool'} from the right sidebar.`
                  : (currentStep.tool === 'pipette' && !pipetteHasTip)
                  ? `With the Pipette equipped, click the Sterile Tips box to attach a tip.`
                  : `Use the ${currentStep.tool === 'pipette' ? 'Pipette' : 'Hand Tool'} on the ${currentStep.target.replace('_', ' ').toUpperCase()}.`}
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={resetProtocol}><RefreshCw size={18} /> Restart</button>
          <button className="btn btn-primary" onClick={onExit}>Exit to Lab</button>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* Photorealistic 2D Vector Workbench */}
        <div 
          ref={workbenchRef}
          onMouseMove={handleMouseMove}
          style={{ 
            flex: 2, position: 'relative', overflow: 'hidden', 
            cursor: heldItem ? 'none' : 'default',
            backgroundImage: 'url(/benchtop_background.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            boxShadow: 'inset 0 0 50px rgba(0,0,0,0.1)'
          }}
        >
          
          {/* Custom Cursor Rendering */}
          {heldItem === 'pipette' && (
            <div style={{ position: 'absolute', left: mousePos.x, top: mousePos.y, pointerEvents: 'none', zIndex: 100, transform: 'translate(-10px, -90px)' }}>
               <svg width="30" height="120" viewBox="0 0 30 120" style={{ filter: 'drop-shadow(5px 10px 10px rgba(0,0,0,0.3))' }}>
                 <rect x="10" y="0" width="10" height="15" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" rx="2" />
                 <rect x="5" y="15" width="20" height="35" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" rx="4" />
                 <rect x="6" y="25" width="18" height="15" fill="#f97316" />
                 <text x="15" y="35" fontSize="8" fill="white" textAnchor="middle" fontWeight="bold">P200</text>
                 <path d="M8 50 L22 50 L18 85 L12 85 Z" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1" />
                 <rect x="12" y="85" width="6" height="5" fill="#64748b" />
                 
                 {/* Render attached tip if true */}
                 {pipetteHasTip && (
                   <g>
                     <path d="M10 90 L20 90 L16 115 L14 115 Z" fill="rgba(255,255,255,0.8)" stroke="#94a3b8" strokeWidth="0.5" />
                     {/* Liquid in tip (animated when clicking target) */}
                     {activeAnimation && currentStep?.tool === 'pipette' && (
                       <path d="M12 95 L18 95 L15 110 Z" fill="#3b82f6" opacity="0.8" />
                     )}
                   </g>
                 )}
               </svg>
            </div>
          )}

          {heldItem === 'hand' && (
            <div style={{ position: 'absolute', left: mousePos.x, top: mousePos.y, pointerEvents: 'none', zIndex: 100, transform: 'translate(-16px, -16px)' }}>
               <Hand size={32} color="#0f172a" style={{ filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.3))' }} />
            </div>
          )}

          {/* Dynamic 2D Equipment Rendering */}
          <div style={{ position: 'absolute', inset: '2rem', display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: '4rem' }}>
             
             {/* Render Tip Box and Waste if Pipette is used */}
             {usesPipette && (
               <>
                 <div onClick={handleTipBoxClick} className="interactive-target" style={{ 
                     cursor: heldItem ? 'none' : 'pointer', 
                     display: 'flex', flexDirection: 'column', alignItems: 'center',
                     transition: 'all 0.2s',
                     transform: activeAnimation === 'tip_box' ? 'scale(1.1) translateY(-10px)' : 'scale(1)'
                   }}>
                   <svg width="100" height="80" viewBox="0 0 100 80" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))', pointerEvents: 'none' }}>
                     <rect x="10" y="30" width="80" height="40" fill="#cbd5e1" rx="4" stroke="#94a3b8" strokeWidth="2" />
                     <path d="M10 30 L20 10 L80 10 L90 30 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
                     {/* Tips in box */}
                     {[25, 45, 65].map(x => (
                       <path key={x} d={`M${x-3} 15 L${x+3} 15 L${x+1} 35 L${x-1} 35 Z`} fill="rgba(255,255,255,0.9)" stroke="#94a3b8" strokeWidth="0.5" />
                     ))}
                     {activeAnimation === 'tip_box' && (
                       <circle cx="50" cy="40" r="15" fill="#22c55e" opacity="0.6" className="animate-fade-in" />
                     )}
                   </svg>
                   <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', fontWeight: 600, background: 'rgba(255,255,255,0.8)', padding: '2px 6px', borderRadius: '4px', border: (!pipetteHasTip && heldItem === 'pipette') ? '2px solid var(--warning)' : '1px solid transparent' }}>Sterile Tips</div>
                 </div>

                 <div onClick={handleWasteClick} className="interactive-target" style={{ cursor: heldItem ? 'none' : 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'absolute', bottom: '2rem', right: '2rem' }}>
                   <svg width="80" height="100" viewBox="0 0 80 100" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))', pointerEvents: 'none' }}>
                     <rect x="10" y="20" width="60" height="80" fill="rgba(239, 68, 68, 0.2)" stroke="#ef4444" strokeWidth="2" strokeDasharray="4" rx="4" />
                     <circle cx="40" cy="60" r="15" fill="none" stroke="#ef4444" strokeWidth="2" />
                     <circle cx="40" cy="60" r="10" fill="none" stroke="#ef4444" strokeWidth="2" />
                     <rect x="0" y="15" width="80" height="10" fill="#ef4444" rx="2" />
                   </svg>
                   <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', fontWeight: 600, color: '#ef4444', background: 'rgba(255,255,255,0.8)', padding: '2px 6px', borderRadius: '4px' }}>Biohazard</div>
                 </div>
               </>
             )}

             {protocol.equipment.map(eq => {
               if (eq === 'pipette' || eq === 'hand') return null; 
               
               const isTarget = currentStep && currentStep.target === eq;
               const isAnimating = activeAnimation === eq;
               
               return (
                 <div 
                   key={eq}
                   onClick={() => executeTarget(eq)}
                   className={isTarget ? "interactive-target" : ""}
                   style={{
                     cursor: heldItem ? 'none' : 'pointer',
                     display: 'flex', flexDirection: 'column', alignItems: 'center',
                     transition: 'all 0.3s',
                     transform: isAnimating ? 'scale(1.1)' : 'scale(1)',
                     filter: isTarget ? 'drop-shadow(0 0 15px rgba(16,185,129,0.4))' : 'none'
                   }}
                 >
                   {/* Equipment SVG Switcher */}
                   {eq.includes('tube') && (
                      <svg width="60" height="80" viewBox="0 0 60 80" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))' }}>
                        <rect x="15" y="15" width="30" height="60" rx="15" fill="rgba(255,255,255,0.6)" stroke="#cbd5e1" strokeWidth="2" />
                        {/* Dynamic liquid based on progress */}
                        {currentStepIndex > 0 && (
                           <path d="M15 45 L45 45 L45 60 Q45 75 30 75 Q15 75 15 60 Z" fill="#3b82f6" opacity={0.6} />
                        )}
                        <rect x="10" y="5" width="40" height="10" rx="3" fill="#3b82f6" />
                        {/* Animation overlay */}
                        {isAnimating && <circle cx="30" cy="30" r="10" fill="#22c55e" opacity="0.8" className="animate-fade-in" />}
                      </svg>
                   )}
                   
                   {eq.includes('plate') && (
                      <svg width="140" height="100" viewBox="0 0 140 100" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))' }}>
                        <rect x="10" y="10" width="120" height="80" rx="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
                        <g fill={currentStepIndex > 1 ? "rgba(59,130,246,0.5)" : "rgba(0,0,0,0.05)"}>
                          {[1,2,3,4,5,6].map(x => [1,2,3,4].map(y => (
                            <circle key={`${x}-${y}`} cx={x*17 + 10} cy={y*16 + 5} r="6" />
                          )))}
                        </g>
                        {isAnimating && <rect x="10" y="10" width="120" height="80" rx="8" fill="rgba(34,197,94,0.3)" className="animate-fade-in" />}
                      </svg>
                   )}

                   {eq === 'centrifuge' && (
                      <svg width="140" height="140" viewBox="0 0 140 140" style={{ filter: 'drop-shadow(0 15px 15px rgba(0,0,0,0.2))' }}>
                        <ellipse cx="70" cy="90" rx="60" ry="40" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2" />
                        <ellipse cx="70" cy="70" rx="55" ry="35" fill="#e2e8f0" />
                        <path d="M70 70 L90 50 A30 20 0 0 0 50 50 Z" fill="#334155" opacity={isAnimating ? 0.8 : 0.1} />
                        <rect x="40" y="105" width="60" height="25" rx="4" fill="#0f172a" />
                        <text x="70" y="122" fontSize="12" fill={isAnimating ? "#22c55e" : "#38bdf8"} textAnchor="middle" fontFamily="monospace">
                          {isAnimating ? "RUNNING" : "13,500"}
                        </text>
                      </svg>
                   )}

                   {eq === 'thermocycler' || eq === 'qpcr_machine' && (
                      <svg width="150" height="120" viewBox="0 0 150 120" style={{ filter: 'drop-shadow(0 15px 15px rgba(0,0,0,0.2))' }}>
                        <rect x="10" y="30" width="130" height="80" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
                        <rect x="20" y="10" width="110" height="30" rx="5" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1" />
                        <rect x="30" y="45" width="90" height="40" fill="#0f172a" rx="4" />
                        <text x="75" y="70" fontSize="16" fill={isAnimating ? "#22c55e" : "#ef4444"} textAnchor="middle" fontFamily="monospace">
                           {isAnimating ? "CYCLING" : "95.0 °C"}
                        </text>
                        <circle cx="120" cy="95" r="5" fill={isAnimating ? "#22c55e" : "#ef4444"} />
                      </svg>
                   )}

                   {eq === 'heat_block' && (
                      <svg width="120" height="90" viewBox="0 0 120 90" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))', pointerEvents: 'none' }}>
                        <rect x="10" y="20" width="100" height="60" rx="6" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="2" />
                        <rect x="20" y="10" width="80" height="20" fill="#cbd5e1" />
                        <g fill={currentStepIndex > 0 ? "rgba(59,130,246,0.8)" : "#94a3b8"}>
                          <circle cx="30" cy="20" r="6" /> <circle cx="50" cy="20" r="6" /> <circle cx="70" cy="20" r="6" /> <circle cx="90" cy="20" r="6" />
                        </g>
                        <rect x="30" y="45" width="60" height="20" fill="#0f172a" rx="2" />
                        <text x="60" y="60" fontSize="12" fill={isAnimating ? "#22c55e" : "#fca5a5"} textAnchor="middle" fontFamily="monospace">
                           {isAnimating ? "HEATING" : "65.0 C"}
                        </text>
                      </svg>
                   )}

                   {eq === 'flask' && (
                      <svg width="80" height="100" viewBox="0 0 80 100" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))', pointerEvents: 'none' }}>
                        <path d="M30 10 L50 10 L50 40 L70 90 L10 90 L30 40 Z" fill="rgba(255,255,255,0.7)" stroke="#cbd5e1" strokeWidth="2" />
                        <path d="M15 75 L65 75 L70 90 L10 90 Z" fill="#3b82f6" opacity={isAnimating ? 0.8 : 0.4} />
                      </svg>
                   )}

                   {eq === 'gel_tray' && (
                      <svg width="120" height="80" viewBox="0 0 120 80" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))', pointerEvents: 'none' }}>
                        <rect x="10" y="20" width="100" height="40" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
                        <rect x="15" y="25" width="90" height="30" fill="rgba(34,197,94,0.1)" />
                        {[20,35,50,65,80].map(x => (
                          <rect key={x} x={x} y="30" width="10" height="5" fill="#0f172a" opacity="0.5" />
                        ))}
                      </svg>
                   )}

                   {eq === 'power_supply' && (
                      <svg width="100" height="80" viewBox="0 0 100 80" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))', pointerEvents: 'none' }}>
                        <rect x="10" y="10" width="80" height="60" rx="4" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="2" />
                        <rect x="20" y="20" width="60" height="20" fill="#0f172a" />
                        <text x="50" y="35" fontSize="14" fill={isAnimating ? "#22c55e" : "#ef4444"} textAnchor="middle" fontFamily="monospace">100V</text>
                        <circle cx="30" cy="55" r="5" fill="#ef4444" />
                        <circle cx="70" cy="55" r="5" fill="#0f172a" />
                      </svg>
                   )}

                   {eq === 'gel_doc' && (
                      <svg width="120" height="140" viewBox="0 0 120 140" style={{ filter: 'drop-shadow(0 15px 15px rgba(0,0,0,0.2))', pointerEvents: 'none' }}>
                        <rect x="20" y="10" width="80" height="120" rx="4" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
                        <rect x="30" y="20" width="60" height="60" rx="4" fill="#0f172a" />
                        <rect x="40" y="90" width="40" height="10" fill="#e2e8f0" />
                        {isAnimating && <rect x="30" y="20" width="60" height="60" fill="rgba(139,92,246,0.3)" />}
                      </svg>
                   )}

                   {eq === 'mortar' && (
                      <svg width="100" height="80" viewBox="0 0 100 80" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))', pointerEvents: 'none' }}>
                        <path d="M10 40 Q50 90 90 40 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
                        <path d="M70 10 L60 60" stroke="#94a3b8" strokeWidth="10" strokeLinecap="round" />
                        {isAnimating && <circle cx="50" cy="50" r="10" fill="#22c55e" opacity="0.6" />}
                      </svg>
                   )}

                   {eq === 'indicator_plant' && (
                      <svg width="100" height="120" viewBox="0 0 100 120" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))', pointerEvents: 'none' }}>
                        <rect x="35" y="80" width="30" height="40" fill="#d97706" />
                        <path d="M50 80 L50 40" stroke="#16a34a" strokeWidth="4" />
                        <path d="M50 60 Q30 40 20 50 Q30 70 50 60 Z" fill={currentStepIndex > 2 ? "#bef264" : "#22c55e"} />
                        <path d="M50 50 Q70 30 80 40 Q70 60 50 50 Z" fill={currentStepIndex > 2 ? "#bef264" : "#22c55e"} />
                      </svg>
                   )}

                   {eq === 'insect_cage' && (
                      <svg width="120" height="120" viewBox="0 0 120 120" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.15))', pointerEvents: 'none' }}>
                        <rect x="10" y="10" width="100" height="100" fill="rgba(255,255,255,0.4)" stroke="#94a3b8" strokeWidth="2" />
                        <path d="M10 30 L110 30 M10 50 L110 50 M10 70 L110 70 M10 90 L110 90" stroke="#cbd5e1" strokeWidth="1" />
                        <path d="M30 10 L30 110 M50 10 L50 110 M70 10 L70 110 M90 10 L90 110" stroke="#cbd5e1" strokeWidth="1" />
                        {isAnimating && <circle cx="60" cy="60" r="10" fill="#ef4444" opacity="0.8" />}
                      </svg>
                   )}

                   {eq === 'climate_chamber' && (
                      <svg width="140" height="160" viewBox="0 0 140 160" style={{ filter: 'drop-shadow(0 15px 15px rgba(0,0,0,0.2))', pointerEvents: 'none' }}>
                        <rect x="10" y="10" width="120" height="140" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
                        <rect x="20" y="20" width="100" height="100" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="1" />
                        <rect x="40" y="130" width="60" height="15" fill="#0f172a" />
                        <text x="70" y="142" fontSize="10" fill={isAnimating ? "#22c55e" : "#38bdf8"} textAnchor="middle" fontFamily="monospace">25°C 70%RH</text>
                      </svg>
                   )}
                   
                   {/* Fallback */}
                   {(!eq.includes('tube') && !eq.includes('plate') && eq !== 'centrifuge' && eq !== 'thermocycler' && eq !== 'qpcr_machine' && eq !== 'heat_block' && eq !== 'flask' && eq !== 'gel_tray' && eq !== 'power_supply' && eq !== 'gel_doc' && eq !== 'mortar' && eq !== 'indicator_plant' && eq !== 'insect_cage' && eq !== 'climate_chamber') && (
                     <div style={{ width: '100px', height: '100px', background: 'white', borderRadius: '12px', border: '2px solid #cbd5e1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', boxShadow: '0 10px 15px rgba(0,0,0,0.1)' }}>
                       🔬
                     </div>
                   )}

                   <div style={{ marginTop: '1rem', fontSize: '0.85rem', fontWeight: 600, color: isTarget ? 'var(--primary)' : 'var(--text-main)', textTransform: 'capitalize', background: 'rgba(255,255,255,0.9)', padding: '0.4rem 0.75rem', borderRadius: '6px', border: isTarget ? '2px solid var(--primary)' : '1px solid transparent' }}>
                     {eq.replace('_', ' ')}
                   </div>
                 </div>
               )
             })}
          </div>

          {isComplete && (
             <div className="animate-fade-in" style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.95)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
               <CheckCircle size={80} color="var(--success)" style={{ marginBottom: '1rem' }} />
               <h2 style={{ color: 'var(--success)', fontSize: '2.5rem', margin: 0, fontWeight: 800 }}>Protocol Complete</h2>
               <p style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '1.2rem', marginTop: '0.5rem' }}>Final Status: {itemState.replace('_', ' ').toUpperCase()}</p>
               <button className="btn btn-primary" style={{ marginTop: '2rem', padding: '1rem 2rem', fontSize: '1.1rem' }} onClick={onExit}>Return to Lab Tour</button>
             </div>
          )}
        </div>

        {/* Sidebar Tools & Protocol Checklist */}
        <div style={{ width: '320px', background: 'white', borderLeft: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column' }}>
          
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)' }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: 'var(--text-main)' }}>Equip Tool</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button 
                className={`btn ${heldItem === 'pipette' ? 'btn-primary' : 'btn-secondary'}`} 
                style={{ padding: '0.75rem' }}
                onClick={() => handleToolSelect('pipette')}
              >
                <Pipette size={20} /> P200 Micropipette
              </button>
              <button 
                className={`btn ${heldItem === 'hand' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.75rem' }} 
                onClick={() => handleToolSelect('hand')}
              >
                <Hand size={20} /> Hand (Operate Mach.)
              </button>
            </div>
          </div>

          <div style={{ padding: '1.5rem', flex: 1, background: '#f8fafc', overflowY: 'auto' }}>
            <h4 style={{ margin: '0 0 1.5rem 0', fontSize: '0.9rem', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Checklist</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {protocol.steps.map((step, idx) => {
                const isPast = idx < currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <div key={step.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', opacity: isPast ? 0.5 : 1 }}>
                    {isPast ? <CheckCircle size={20} color="var(--success)" style={{ flexShrink: 0 }} /> : (isCurrent ? <Play size={20} color="var(--warning)" style={{ flexShrink: 0 }} /> : <div style={{width:'20px', height: '20px', borderRadius: '50%', border: '2px solid #cbd5e1', flexShrink: 0}}></div>)}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: isCurrent ? 700 : 500, color: isCurrent ? 'var(--primary)' : 'var(--text-main)' }}>
                        {step.label}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
            
            <div style={{ marginTop: '3rem', padding: '1rem', background: 'white', borderRadius: '8px', border: '1px solid var(--border-light)', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
               <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Sample State</div>
               <div style={{ fontSize: '1.1rem', color: 'var(--accent)', fontWeight: 'bold' }}>{itemState.replace('_', ' ').toUpperCase()}</div>
            </div>
          </div>

        </div>

      </div>

      
      {/* Machine Modal Overlay */}
      {activeMachineModal && (
        <MachineInterface 
          machineType={activeMachineModal}
          onClose={() => setActiveMachineModal(null)}
          onComplete={() => {
            setActiveMachineModal(null);
            completeStep(protocol.steps[currentStepIndex]);
          }}
        />
      )}

    </div>
  );
}
