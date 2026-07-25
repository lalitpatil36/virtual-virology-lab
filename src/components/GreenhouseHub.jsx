import { useState } from 'react';
import { Camera, Thermometer, Droplets, Leaf, Activity, PlayCircle, Info } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

const PLANTS = [
  { id: 1, name: 'Nicotiana tabacum', status: 'Healthy', symptom: 'None', vir: null, bg: 'linear-gradient(to bottom, #14532d, #064e3b)' },
  { id: 2, name: 'Solanum lycopersicum', status: 'Infected', symptom: 'Mosaic, Stunting', vir: 'TMV', bg: 'linear-gradient(to bottom, #3f6212, #14532d)' },
  { id: 3, name: 'Citrus sinensis', status: 'Infected', symptom: 'Vein Clearing', vir: 'CTV', bg: 'linear-gradient(to bottom, #a16207, #3f6212)' },
  { id: 4, name: 'Solanum tuberosum', status: 'Infected', symptom: 'Necrotic Rings', vir: 'PVY', bg: 'linear-gradient(to bottom, #713f12, #451a03)' },
];

export default function GreenhouseHub() {
  const [selectedPlant, setSelectedPlant] = useState(PLANTS[1]);
  const [hsiActive, setHsiActive] = useState(false);
  const { tasks, completeTask, logError } = useSimulation();

  const handlePrepareSap = () => {
    completeTask('prep_buffer');
  };

  const handleDustCarborundum = () => {
    if (!tasks.prep_buffer) {
      logError("Cannot apply carborundum without preparing the sap first.");
      return;
    }
    completeTask('dust_carborundum');
  };

  const handleRubInoculate = () => {
    if (!tasks.dust_carborundum) {
      logError("Mechanical inoculation failed. Plant surface was not abraded.");
      return;
    }
    completeTask('rub_inoculate');
    
    // Simulate plant getting infected visually if it was healthy
    if (selectedPlant.status === 'Healthy') {
      setSelectedPlant({
        ...selectedPlant,
        status: 'Infected',
        symptom: 'Early Chlorosis',
        vir: 'Inoculated Pathogen',
        bg: 'linear-gradient(to bottom, #3f6212, #14532d)'
      });
    }
  };

  return (
    <div style={{ height: '100%', display: 'flex', gap: '2rem' }}>
      
      {/* Main View Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Environment Controls Header */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <div>
            <h2 className="text-gradient" style={{ margin: 0, fontSize: '1.5rem' }}>Greenhouse Bay Alpha</h2>
            <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Controlled Environment Agriculture</p>
          </div>
          
          <div style={{ height: '40px', width: '1px', background: 'var(--border-light)' }}></div>
          
          <div style={{ display: 'flex', gap: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', color: 'var(--danger)' }}>
                <Thermometer size={20} />
              </div>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>24.5°C</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Temperature</div>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', color: 'var(--secondary)' }}>
                <Droplets size={20} />
              </div>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>68%</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Humidity</div>
              </div>
            </div>
          </div>
          
          <div style={{ marginLeft: 'auto' }}>
            <button 
              className={`btn ${hsiActive ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setHsiActive(!hsiActive)}
            >
              <Camera size={18} />
              {hsiActive ? 'HSI Scanner Active' : 'Toggle HSI Scanner'}
            </button>
          </div>
        </div>

        {/* Plant Visualizer */}
        <div className="glass-panel" style={{ flex: 1, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: selectedPlant.bg, transition: 'background 0.5s ease' }}>
          
          {/* HSI Overlay Overlay */}
          {hsiActive && (
            <div className="animate-fade-in" style={{ position: 'absolute', inset: 0, background: 'rgba(139, 92, 246, 0.2)', backdropFilter: 'sepia(40%) hue-rotate(240deg) contrast(150%)', pointerEvents: 'none', zIndex: 5, mixBlendMode: 'overlay' }}>
              <div style={{ position: 'absolute', top: '2rem', right: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ background: 'rgba(0,0,0,0.8)', padding: '0.5rem 1rem', borderRadius: '4px', fontSize: '0.8rem', color: '#a78bfa', border: '1px solid #8b5cf6', fontFamily: 'monospace' }}>
                  VNIR RANGE: 400-1000nm
                </div>
                {selectedPlant.status !== 'Healthy' && (
                  <div style={{ background: 'rgba(0,0,0,0.8)', padding: '0.5rem 1rem', borderRadius: '4px', fontSize: '0.8rem', color: '#a78bfa', border: '1px solid #8b5cf6', fontFamily: 'monospace' }}>
                    REFLECTANCE ANOMALY DETECTED
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Plant Graphic Mock */}
          <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
            <Leaf size={160} color={selectedPlant.status === 'Healthy' ? '#4ade80' : (hsiActive ? '#f87171' : '#a3e635')} style={{ transition: 'all 0.5s ease', filter: hsiActive ? 'drop-shadow(0 0 20px rgba(248, 113, 113, 0.8))' : 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))' }} />
            <h3 style={{ marginTop: '2rem', fontSize: '1.8rem', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>{selectedPlant.name}</h3>
            {selectedPlant.status !== 'Healthy' && (
              <div className="animate-fade-in" style={{ display: 'inline-block', marginTop: '1rem', padding: '0.5rem 1.5rem', background: 'rgba(239, 68, 68, 0.2)', border: '1px solid var(--danger)', borderRadius: '20px', color: '#fca5a5', fontWeight: 600 }}>
                Symptoms: {selectedPlant.symptom}
              </div>
            )}
          </div>
          
        </div>
      </div>

      {/* Right Sidebar - Tools & Plant Selection */}
      <div style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Plant List */}
        <div className="glass-panel" style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Leaf size={18} color="var(--primary)" /> Specimen Roster
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto' }}>
            {PLANTS.map((plant) => (
              <div 
                key={plant.id}
                onClick={() => setSelectedPlant(plant)}
                style={{
                  padding: '1rem',
                  borderRadius: '8px',
                  background: selectedPlant.id === plant.id ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.3)',
                  border: `1px solid ${selectedPlant.id === plant.id ? 'var(--primary)' : 'var(--border-light)'}`,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', fontStyle: 'italic' }}>{plant.name}</div>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: plant.status === 'Healthy' ? 'var(--success)' : 'var(--warning)', marginTop: '6px' }}></div>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  {plant.status === 'Healthy' ? 'Control Group' : `Suspected: ${plant.vir}`}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Panel - Mechanical Inoculation */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={18} color="var(--secondary)" /> Interactions
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button 
              className={`btn ${tasks.prep_buffer ? 'btn-primary' : 'btn-secondary'}`} 
              style={{ width: '100%', justifyContent: 'flex-start' }}
              onClick={handlePrepareSap}
            >
              <PlayCircle size={18} color={tasks.prep_buffer ? "white" : "var(--primary)"} />
              Prepare Sap Inoculum
            </button>
            <button 
              className={`btn ${tasks.dust_carborundum ? 'btn-primary' : 'btn-secondary'}`} 
              style={{ width: '100%', justifyContent: 'flex-start' }}
              onClick={handleDustCarborundum}
            >
              <Info size={18} color={tasks.dust_carborundum ? "white" : "var(--warning)"} />
              Dust Carborundum
            </button>
            <button 
              className={`btn ${tasks.rub_inoculate ? 'btn-primary' : 'btn-secondary'}`} 
              style={{ width: '100%', justifyContent: 'flex-start', opacity: tasks.dust_carborundum ? 1 : 0.5, cursor: tasks.dust_carborundum ? 'pointer' : 'not-allowed' }}
              onClick={handleRubInoculate}
            >
              <Activity size={18} />
              Rub Inoculate Target
            </button>
          </div>
          {!tasks.rub_inoculate && (
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1rem', textAlign: 'center', fontStyle: 'italic' }}>
              Follow protocol steps sequentially to inoculate successfully.
            </p>
          )}
        </div>

      </div>
    </div>
  );
}
