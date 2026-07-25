import { useState } from 'react';
import './index.css';
import VirtualTour from './components/VirtualTour';
import ProtocolEngine from './components/ProtocolEngine';
import BioinformaticsTerminal from './components/BioinformaticsTerminal';
import HSIBooth from './components/HSIBooth';
import ProtocolEditor from './components/ProtocolEditor';
import { SimulationProvider } from './context/SimulationContext';

function App() {
  // 'tour', 'protocol', 'bioinformatics', 'hsi', 'editor'
  const [currentView, setCurrentView] = useState('tour');
  const [activeProtocol, setActiveProtocol] = useState(null);

  const handleLaunchProtocol = (protocolId) => {
    setActiveProtocol(protocolId);
    setCurrentView('protocol');
  };

  const handleNavigate = (view) => {
    setCurrentView(view);
    setActiveProtocol(null);
  };

  return (
    <SimulationProvider>
      <div className="app-container" style={{ display: 'block' }}>
        
        {/* Lab 60 Header Bar */}
        <header className="glass-panel" style={{ 
          borderRadius: 0, borderTop: 'none', borderLeft: 'none', borderRight: 'none',
          padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          position: 'sticky', top: 0, zIndex: 50, background: 'rgba(9, 9, 11, 0.9)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="status-indicator"></div>
            <h1 className="text-gradient" style={{ fontSize: '1.25rem', margin: 0 }}>
              Lab 60 <span className="text-muted" style={{ fontSize: '1rem', fontWeight: 400, marginLeft: '0.5rem' }}>Global Research Facility</span>
            </h1>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white', fontSize: '0.8rem' }}>
              LP
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>Mr Lalit P Patil</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--primary)' }}>Lead Investigator</span>
            </div>
          </div>
        </header>

        {/* Main View Area */}
        <div className="flex-1 overflow-hidden relative" style={{ height: 'calc(100vh - 70px)' }}>
          {currentView === 'tour' && (
            <VirtualTour 
              onLaunchProtocol={handleLaunchProtocol} 
              onNavigate={handleNavigate}
            />
          )}
          {currentView === 'protocol' && (
            <ProtocolEngine 
              protocolId={activeProtocol} 
              onExit={() => handleNavigate('tour')} 
            />
          )}
          {currentView === 'bioinformatics' && (
             <BioinformaticsTerminal onExit={() => handleNavigate('tour')} />
          )}
          {currentView === 'hsi' && (
             <HSIBooth onExit={() => handleNavigate('tour')} />
          )}
          {currentView === 'editor' && (
             <ProtocolEditor onExit={() => handleNavigate('tour')} />
          )}
        </div>
        
      </div>
    </SimulationProvider>
  );
}

export default App;
