import { useState, useRef, useEffect } from 'react';
import { MapPin, Terminal, Camera, Book, Leaf } from 'lucide-react';
import { PROTOCOLS } from '../data/protocols';

export default function VirtualTour({ onLaunchProtocol, onNavigate }) {
  const protocolList = Object.values(PROTOCOLS);
  const containerRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // 3D Parallax Effect
  const handleMouseMove = (e) => {
    if (containerRef.current) {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 20; // max 20px shift
      const y = (e.clientY / innerHeight - 0.5) * 20;
      setMousePos({ x, y });
    }
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      style={{ 
        height: '100%', 
        position: 'relative', 
        display: 'flex', 
        flexDirection: 'column',
        overflow: 'hidden',
        background: '#0f172a'
      }}
    >
      {/* 3D Background Layer */}
      <div style={{
        position: 'absolute',
        top: -30, bottom: -30, left: -30, right: -30,
        backgroundImage: 'url(/virtual_lab_background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transform: `translate(${mousePos.x * -1}px, ${mousePos.y * -1}px) scale(1.05)`,
        transition: 'transform 0.1s ease-out',
        zIndex: 0
      }} />
      
      {/* Dark overlay for readability at the top */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '150px', background: 'linear-gradient(to bottom, rgba(255,255,255,0.9), transparent)', zIndex: 1 }}></div>

      <div style={{ padding: '2rem', textAlign: 'center', position: 'relative', zIndex: 10 }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '0.5rem', color: 'var(--primary)', fontWeight: '800' }}>Lab 60</h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-main)', fontWeight: '500' }}>Comprehensive Virtual Virology Facility</p>
      </div>

      {/* Interactive 3D Lab Hotspots */}
      <div style={{ flex: 1, position: 'relative', zIndex: 10, transform: `translate(${mousePos.x * -0.5}px, ${mousePos.y * -0.5}px)`, transition: 'transform 0.1s ease-out' }}>
        
        {/* Molecular Benchtop Protocols */}
        <div style={{ position: 'absolute', top: '50%', left: '20%', transform: 'translate(-50%, -50%)' }}>
           <ProtocolHotspot protocol={protocolList[0]} onLaunch={onLaunchProtocol} />
        </div>
        <div style={{ position: 'absolute', top: '65%', left: '45%', transform: 'translate(-50%, -50%)' }}>
           <ProtocolHotspot protocol={protocolList[1]} onLaunch={onLaunchProtocol} />
        </div>
        <div style={{ position: 'absolute', top: '60%', left: '55%', transform: 'translate(-50%, -50%)' }}>
           <ProtocolHotspot protocol={protocolList[2]} onLaunch={onLaunchProtocol} />
        </div>
        <div style={{ position: 'absolute', top: '45%', left: '80%', transform: 'translate(-50%, -50%)' }}>
           <ProtocolHotspot protocol={protocolList[3]} onLaunch={onLaunchProtocol} />
        </div>
        <div style={{ position: 'absolute', top: '55%', left: '75%', transform: 'translate(-50%, -50%)' }}>
           <ProtocolHotspot protocol={protocolList[4]} onLaunch={onLaunchProtocol} />
        </div>

        {/* New Specialized Modules */}
        <div style={{ position: 'absolute', top: '25%', left: '15%', transform: 'translate(-50%, -50%)' }}>
           <ModuleHotspot 
              icon={<Terminal size={24} color="white" />} 
              name="Bioinformatics Terminal" 
              desc="Sequence Curation, Assembly, & BLAST" 
              color="#10b981"
              onClick={() => onNavigate('bioinformatics')} 
           />
        </div>

        <div style={{ position: 'absolute', top: '35%', left: '85%', transform: 'translate(-50%, -50%)' }}>
           <ModuleHotspot 
              icon={<Camera size={24} color="white" />} 
              name="HSI Booth" 
              desc="Hyperspectral Imaging & Stress Scans" 
              color="#8b5cf6"
              onClick={() => onNavigate('hsi')} 
           />
        </div>
        
        <div style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translate(-50%, -50%)' }}>
           <ModuleHotspot 
              icon={<Leaf size={24} color="white" />} 
              name="Greenhouse Suite" 
              desc="Vector Trials & Mechanical Inoculation" 
              color="#22c55e"
              onClick={() => {
                // For now, load Mechanical Inoculation protocol directly from the Greenhouse hotspot
                const mechInoc = protocolList.find(p => p.id === 'mechanical_inoculation');
                if (mechInoc) onLaunchProtocol(mechInoc.id);
              }} 
           />
        </div>

      </div>
      
      {/* Bottom Nav Bar */}
      <div style={{ position: 'absolute', bottom: '2rem', left: '2rem', right: '2rem', display: 'flex', justifyContent: 'space-between', zIndex: 10 }}>
         <button onClick={() => onNavigate('editor')} className="btn btn-primary glass-panel" style={{ padding: '1rem 2rem', borderRadius: '30px', fontSize: '1rem', color: 'var(--primary)', background: 'rgba(255,255,255,0.9)' }}>
           <Book size={20} /> Protocol Manuals & Editor
         </button>
         
         <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', padding: '1rem 2rem', borderRadius: '30px', fontWeight: 'bold' }}>
           Move mouse to look around. Click a workstation to enter.
         </div>
      </div>

    </div>
  );
}

function ProtocolHotspot({ protocol, onLaunch }) {
  if (!protocol) return null;
  const [hovered, setHovered] = useState(false);

  return (
    <div 
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
    >
      <div 
        onClick={() => onLaunch(protocol.id)}
        style={{ 
          width: '50px', height: '50px', 
          background: 'rgba(59, 130, 246, 0.9)', 
          borderRadius: '50%', 
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: hovered ? '0 0 20px rgba(59, 130, 246, 0.8)' : '0 0 10px rgba(0,0,0,0.5)',
          border: '3px solid white',
          transform: hovered ? 'scale(1.1)' : 'scale(1)',
          transition: 'all 0.2s',
          animation: 'pulse 2s infinite'
        }}
      >
        <MapPin color="white" size={24} />
      </div>
      
      {hovered && (
        <div className="animate-fade-in glass-panel" style={{ position: 'absolute', top: '60px', width: '220px', padding: '1rem', textAlign: 'center', zIndex: 100 }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: 'var(--primary)' }}>{protocol.name}</h3>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{protocol.description}</p>
        </div>
      )}
    </div>
  );
}

function ModuleHotspot({ icon, name, desc, color, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div 
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
    >
      <div 
        onClick={onClick}
        style={{ 
          width: '60px', height: '60px', 
          background: color, 
          borderRadius: '12px', 
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: hovered ? `0 0 20px ${color}` : '0 0 10px rgba(0,0,0,0.5)',
          border: '3px solid white',
          transform: hovered ? 'scale(1.1)' : 'scale(1)',
          transition: 'all 0.2s',
        }}
      >
        {icon}
      </div>
      
      {hovered && (
        <div className="animate-fade-in glass-panel" style={{ position: 'absolute', top: '75px', width: '250px', padding: '1rem', textAlign: 'center', zIndex: 100 }}>
          <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: color }}>{name}</h3>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{desc}</p>
        </div>
      )}
    </div>
  );
}
