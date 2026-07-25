import { useState } from 'react';
import { Beaker, Droplets, Droplet, Activity, RotateCw } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

export default function SerologySuite() {
  const { tasks, completeTask, incrementTask, logError } = useSimulation();
  const [reading, setReading] = useState(false);

  const handleWash = () => {
    if (!tasks.plate_coated) {
      logError("Cannot wash an uncoated plate. Coat with capture antibodies first.");
      return;
    }
    incrementTask('plate_washed');
  };

  const handleRead = () => {
    if (!tasks.plate_loaded) {
      logError("No samples loaded in the plate.");
      return;
    }
    setReading(true);
  };

  return (
    <div style={{ height: '100%', display: 'flex', gap: '2rem' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <div>
            <h2 className="text-gradient" style={{ margin: 0, fontSize: '1.5rem' }}>Serological Suite</h2>
            <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>DAS-ELISA Diagnostics</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', flex: 1 }}>
          
          {/* Microplate Washer */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <RotateCw size={20} color="var(--primary)" /> Microplate Washer
            </h3>
            
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '3rem', fontWeight: 'bold', color: tasks.plate_washed >= 3 ? 'var(--success)' : 'var(--warning)' }}>
                {tasks.plate_washed || 0} / 3
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Wash Cycles Completed</div>
            </div>

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexDirection: 'column' }}>
              <button className="btn btn-secondary" onClick={() => completeTask('plate_coated')}>
                1. Coat Plate (Capture Ab)
              </button>
              <button className="btn btn-primary" onClick={handleWash}>
                2. Run Wash Cycle
              </button>
              <button className="btn btn-secondary" onClick={() => completeTask('plate_loaded')}>
                3. Load Samples
              </button>
            </div>
          </div>

          {/* Spectrophotometer */}
          <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <Activity size={20} color="var(--secondary)" /> Spectrophotometer (405nm)
            </h3>
            
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
               {reading ? (
                 <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '4px' }}>
                   {Array.from({ length: 96 }).map((_, i) => {
                     // Consequence: If washed < 3, false positives everywhere
                     const isFalsePositive = (tasks.plate_washed || 0) < 3;
                     const isPositive = isFalsePositive || (i % 7 === 0);
                     const color = isPositive ? '#eab308' : 'transparent';
                     
                     return (
                       <div key={i} style={{ aspectRatio: '1/1', background: color, border: '1px solid var(--border-light)', borderRadius: '50%' }}></div>
                     )
                   })}
                 </div>
               ) : (
                 <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                    Insert plate to read
                 </div>
               )}
            </div>
            
            {reading && (tasks.plate_washed || 0) < 3 && (
               <div className="animate-fade-in" style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--danger)', marginTop: '1rem' }}>
                 <div style={{ fontSize: '0.8rem', color: '#fca5a5' }}>Consequence: False Positives</div>
                 <div style={{ fontSize: '0.85rem', color: 'white', marginTop: '0.25rem' }}>Plate was not washed 3 times. Unbound enzyme-conjugate reacted with substrate, causing all wells to turn yellow.</div>
               </div>
            )}

            <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleRead}>Read Absorbance</button>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
