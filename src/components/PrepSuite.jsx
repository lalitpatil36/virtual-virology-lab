import { useState, useEffect } from 'react';
import { FlaskConical, Scale, ThermometerSun, Wind, Droplet, AlertTriangle } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

export default function PrepSuite() {
  const [autoclaveStatus, setAutoclaveStatus] = useState('idle'); // idle, running, complete
  const [autoclaveWater, setAutoclaveWater] = useState(false);
  const { completeTask, logError } = useSimulation();

  const handleStartAutoclave = () => {
    if (!autoclaveWater) {
      logError("Autoclave failed to start: No distilled water in the chamber. Risk of heating element burnout.");
      return;
    }
    setAutoclaveStatus('running');
    setTimeout(() => {
      setAutoclaveStatus('complete');
      completeTask('autoclave_run');
    }, 3000);
  };

  return (
    <div style={{ height: '100%', display: 'flex', gap: '2rem' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <div>
            <h2 className="text-gradient" style={{ margin: 0, fontSize: '1.5rem' }}>Preparation Suite</h2>
            <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Sterilization & Media Assembly</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', flex: 1 }}>
          
          {/* Autoclave Mock */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ThermometerSun size={20} color="var(--primary)" /> Autoclave HX-300
              </h3>
              <div className={`status-indicator ${autoclaveStatus === 'running' ? 'busy' : (autoclaveStatus === 'idle' ? 'offline' : '')}`}></div>
            </div>
            
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: autoclaveStatus === 'running' ? 'var(--warning)' : 'var(--text-muted)' }}>
                  {autoclaveStatus === 'running' ? '121°C' : (autoclaveStatus === 'complete' ? '22°C (Done)' : '22°C')}
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  {autoclaveStatus === 'running' ? 'Pressure: 15 psi | Time: 12:45' : 'Ready for Cycle'}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexDirection: 'column' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                  <input type="checkbox" checked={autoclaveWater} onChange={(e) => setAutoclaveWater(e.target.checked)} />
                  Fill Chamber with ddH2O
                </label>
              </div>
              <button 
                className="btn btn-primary" 
                style={{ width: '100%' }}
                onClick={handleStartAutoclave}
                disabled={autoclaveStatus === 'running'}
              >
                Start Liquid Cycle (121°C / 15m)
              </button>
            </div>
          </div>

          {/* Laminar Flow Mock */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Wind size={20} color="var(--secondary)" /> Laminar Flow Hood
              </h3>
              <div className="status-indicator"></div>
            </div>
            
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', background: 'rgba(59, 130, 246, 0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--secondary-glow)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'rgba(0,0,0,0.5)', borderRadius: '8px' }}>
                <Wind color="var(--secondary)" /> <span>HEPA Filter Status: 98% Optimal</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'rgba(0,0,0,0.5)', borderRadius: '8px' }}>
                <FlaskConical color="#eab308" /> <span>Sterile ddH2O Aliquots</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--danger)', borderRadius: '8px', color: '#fca5a5' }}>
                <AlertTriangle color="var(--danger)" /> <span>UV Germicidal Lamp: OFF</span>
              </div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }}>Toggle UV Lamp</button>
              <button className="btn btn-secondary" style={{ flex: 1 }}>Prepare Aliquots</button>
            </div>
          </div>
          
        </div>
      </div>
      
      {/* Inventory */}
      <div style={{ width: '320px', display: 'flex', flexDirection: 'column' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', flex: 1 }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Scale size={18} color="var(--primary)" /> Reagent Inventory
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {['PBS Wash Buffer (10x)', 'Sodium Hypochlorite (4%)', 'Ethanol (70%)', 'TAE Buffer (50x)', 'Carborundum'].map(item => (
              <div key={item} style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '6px', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between' }}>
                <span>{item}</span>
                <Droplet size={14} color="var(--primary)" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
