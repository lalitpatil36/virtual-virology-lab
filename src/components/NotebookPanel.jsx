import { useState } from 'react';
import { X, CheckCircle2, Circle, ArrowRight, Database } from 'lucide-react';
import { useSimulation } from '../context/SimulationContext';

const PROTOCOLS = [
  { id: 'p1', title: 'Level 1: Mechanical Inoculation', steps: [
    { id: 'prep_buffer', text: 'Prepare sap inoculum buffer (Prep Suite)' },
    { id: 'dust_carborundum', text: 'Add carborundum abrasive to leaf surface' },
    { id: 'rub_inoculate', text: 'Apply viral sap mechanically (Greenhouse)' }
  ]},
  { id: 'p2', title: 'Level 2: DAS-ELISA Preparation', steps: [
    { id: 'plate_coated', text: 'Coat 96-well microplate with capture antibodies' },
    { id: 'plate_washed', text: 'Wash 3x with PBS-Tween' },
    { id: 'plate_loaded', text: 'Load plant sap extract' }
  ]}
];

export default function NotebookPanel({ onClose }) {
  const [activeTab, setActiveTab] = useState('protocols');
  const { tasks } = useSimulation();

  return (
    <div 
      className="glass-panel animate-fade-in"
      style={{
        position: 'absolute',
        top: '1rem',
        right: '1rem',
        bottom: '1rem',
        width: '400px',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
        background: 'rgba(24, 24, 27, 0.95)',
        backdropFilter: 'blur(20px)'
      }}
    >
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '1.2rem' }} className="text-gradient-accent">Digital Lab Notebook</h2>
        <button className="btn-icon" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-light)' }}>
        <button 
          onClick={() => setActiveTab('theory')}
          style={{ flex: 1, padding: '1rem', background: 'none', border: 'none', color: activeTab === 'theory' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'theory' ? '2px solid var(--primary)' : '2px solid transparent', cursor: 'pointer', fontWeight: 500 }}
        >
          Theory
        </button>
        <button 
          onClick={() => setActiveTab('protocols')}
          style={{ flex: 1, padding: '1rem', background: 'none', border: 'none', color: activeTab === 'protocols' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'protocols' ? '2px solid var(--primary)' : '2px solid transparent', cursor: 'pointer', fontWeight: 500 }}
        >
          Protocols
        </button>
        <button 
          onClick={() => setActiveTab('data')}
          style={{ flex: 1, padding: '1rem', background: 'none', border: 'none', color: activeTab === 'data' ? 'var(--primary)' : 'var(--text-muted)', borderBottom: activeTab === 'data' ? '2px solid var(--primary)' : '2px solid transparent', cursor: 'pointer', fontWeight: 500 }}
        >
          Data Sheets
        </button>
      </div>

      <div style={{ padding: '1.5rem', flex: 1, overflowY: 'auto' }}>
        {activeTab === 'theory' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ color: 'var(--text-main)' }}>Viral Morphology</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Plant viruses like <strong>Tobacco mosaic virus (TMV)</strong> have rod-shaped particles and positive-sense ssRNA genomes. 
              Understanding genome organization is critical for targeting diagnostic assays (e.g., targeting the Coat Protein gene).
            </p>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '8px', border: '1px dashed var(--border-light)' }}>
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/TMV_structure.png/300px-TMV_structure.png" alt="TMV Structure" style={{ width: '100%', borderRadius: '4px', opacity: 0.8 }} />
            </div>
            <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderLeft: '4px solid var(--secondary)', borderRadius: '4px' }}>
              <p style={{ fontSize: '0.85rem', color: '#93c5fd' }}>
                NCBI Reference: NC_001367.1 (Tobacco mosaic virus, complete genome). ICTV Taxonomy: <em>Tobamovirus</em>.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'protocols' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {PROTOCOLS.map((protocol) => (
              <div key={protocol.id}>
                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-main)' }}>{protocol.title}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {protocol.steps.map((step, idx) => {
                    let isDone = tasks[step.id];
                    if (step.id === 'plate_washed') {
                      isDone = tasks[step.id] >= 3;
                    }
                    return (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                      {isDone ? (
                        <CheckCircle2 size={18} color="var(--success)" style={{ flexShrink: 0, marginTop: '2px' }} />
                      ) : (
                        <Circle size={18} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: '2px' }} />
                      )}
                      <span style={{ fontSize: '0.9rem', color: isDone ? 'var(--text-muted)' : 'var(--text-main)', textDecoration: isDone ? 'line-through' : 'none' }}>
                        {step.text} {step.id === 'plate_washed' && !isDone && `(${tasks[step.id] || 0}/3)`}
                      </span>
                    </div>
                  )})}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'data' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
             <Database size={48} color="var(--border-light)" />
             <p className="text-muted" style={{ textAlign: 'center' }}>No experimental data collected yet.<br/>Start a protocol to generate data sheets.</p>
          </div>
        )}
      </div>

      <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border-light)' }}>
        <button className="btn btn-primary" style={{ width: '100%' }}>
          Export PDF Report <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
