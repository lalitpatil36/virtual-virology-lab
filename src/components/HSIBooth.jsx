export default function HSIBooth({ onExit }) {
  return (
    <div style={{ height: '100%', background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '1.5rem', background: '#1e293b', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Hyperspectral Imaging (HSI) & Remote Sensing Booth</h2>
        <button onClick={onExit} className="btn btn-primary">Exit Booth</button>
      </div>
      <div style={{ flex: 1, display: 'flex', padding: '2rem', gap: '2rem' }}>
         <div style={{ flex: 2, background: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold' }}>Live Camera Feed (VNIR/SWIR)</div>
            <div style={{ flex: 1, background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
               <div style={{ fontSize: '3rem' }}>🪴</div>
               <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: '4px', background: 'rgba(239,68,68,0.5)', boxShadow: '0 0 10px red', animation: 'scan 3s infinite alternate' }}></div>
               <style>{`
                 @keyframes scan { from { left: 10%; } to { left: 90%; } }
               `}</style>
            </div>
         </div>
         <div style={{ flex: 1, background: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', padding: '1.5rem' }}>
            <h3 style={{ marginTop: 0 }}>Spectral Reflectance</h3>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Monitoring red-edge shift (700-740nm) for pre-symptomatic stress.</p>
            <div style={{ width: '100%', height: '200px', borderLeft: '2px solid #cbd5e1', borderBottom: '2px solid #cbd5e1', position: 'relative', marginTop: '2rem' }}>
               {/* Mock Graph */}
               <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                 <path d="M0,80 Q20,80 40,60 T60,20 T80,10 T100,5" fill="none" stroke="#3b82f6" strokeWidth="2" />
                 <path d="M0,70 Q20,70 40,55 T60,30 T80,25 T100,20" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="4" />
               </svg>
            </div>
            <div style={{ marginTop: '2rem' }}>
               <button className="btn btn-primary" style={{ width: '100%' }}>Initiate Scan</button>
            </div>
         </div>
      </div>
    </div>
  );
}
