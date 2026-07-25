import { useState } from 'react';

const REAL_PROTOCOLS = [
  {
    title: 'DNA/RNA Isolation (Qiagen RNeasy Plant Mini Kit)',
    summary: 'Extraction of total RNA from plant cells and tissues.',
    steps: [
      '1. Determine the amount of plant tissue. Do not use more than 100 mg.',
      '2. Grind tissue under liquid nitrogen to a fine powder using a mortar and pestle.',
      '3. Transfer the tissue powder and liquid nitrogen to an appropriately sized tube and allow the liquid nitrogen to evaporate.',
      '4. Add 450 μl of Buffer RLT to a maximum of 100 mg of tissue powder. Vortex vigorously.',
      '5. Transfer the lysate to a QIAshredder spin column placed in a 2 ml collection tube, and centrifuge for 2 min at maximum speed.',
      '6. Transfer the supernatant of the flow-through to a new microcentrifuge tube.',
      '7. Add 0.5 volume of ethanol (96-100%) to the cleared lysate, and mix immediately by pipetting.',
      '8. Transfer the sample (usually 650 μl) to an RNeasy spin column placed in a 2 ml collection tube.',
      '9. Centrifuge for 15 s at >8000 x g. Discard the flow-through.',
      '10. Add 700 μl Buffer RW1 to the RNeasy spin column. Centrifuge for 15 s at >8000 x g.',
      '11. Add 500 μl Buffer RPE to the RNeasy spin column. Centrifuge for 15 s at >8000 x g.',
      '12. Add another 500 μl Buffer RPE. Centrifuge for 2 min at >8000 x g to dry the silica-gel membrane.',
      '13. Transfer the RNeasy spin column to a new 1.5 ml collection tube.',
      '14. Add 30-50 μl RNase-free water directly to the spin column membrane. Centrifuge for 1 min at >8000 x g to elute the RNA.'
    ]
  },
  {
    title: 'Routine PCR (Taq DNA Polymerase)',
    summary: 'Standard polymerase chain reaction protocol for routine amplification.',
    steps: [
      '1. Thaw all reagents on ice. Briefly centrifuge to collect contents at the bottom of the tubes.',
      '2. Prepare a master mix by adding reagents in the following order: Nuclease-free water, 10X PCR Buffer, dNTP mix (200 μM each), Forward Primer (0.2 μM), Reverse Primer (0.2 μM), Template DNA (10 ng - 1 μg), and Taq DNA Polymerase (1.25 units/50 μl rxn).',
      '3. Gently mix the reaction and spin down in a microcentrifuge.',
      '4. Transfer PCR tubes to a thermocycler.',
      '5. Thermocycling Conditions:',
      '   - Initial Denaturation: 95°C for 30 seconds',
      '   - 30 Cycles of:',
      '     * Denaturation: 95°C for 15-30 seconds',
      '     * Annealing: 45-68°C for 15-60 seconds (usually 5°C below Tm of primers)',
      '     * Extension: 72°C for 1 minute/kb',
      '   - Final Extension: 72°C for 5 minutes',
      '   - Hold: 4°C indefinitely.',
      '6. Analyze 5 μl of the PCR product by agarose gel electrophoresis.'
    ]
  },
  {
    title: 'Agarose Gel Electrophoresis',
    summary: 'Preparation and running of agarose gels for nucleic acid visualization.',
    steps: [
      '1. Weigh out the appropriate amount of agarose powder (e.g., 1.0 g for a 1% gel).',
      '2. Add the agarose to a flask containing 100 ml of 1X TAE or TBE buffer.',
      '3. Heat the mixture in a microwave until the agarose is completely dissolved. Swirl occasionally.',
      '4. Let the agarose solution cool to ~50-60°C.',
      '5. Add a nucleic acid stain (e.g., Ethidium Bromide or SYBR Safe) to the appropriate concentration and swirl to mix.',
      '6. Pour the agarose into a gel casting tray with a comb in place.',
      '7. Allow the gel to solidify completely (usually 20-30 minutes at room temperature).',
      '8. Carefully remove the comb and place the gel in the electrophoresis tank.',
      '9. Fill the tank with running buffer (1X TAE or TBE) until the gel is submerged.',
      '10. Mix DNA samples with loading dye and pipet into the wells.',
      '11. Run the gel at ~5-10 V/cm (usually 100V for 45-60 minutes).',
      '12. Visualize the DNA bands using a Gel Documentation System with a UV or Blue light transilluminator.'
    ]
  },
  {
    title: 'Quantitative PCR (SYBR Green)',
    summary: 'Real-time amplification and quantification of target DNA.',
    steps: [
      '1. Prepare a master mix containing SYBR Green PCR Master Mix, Forward Primer, Reverse Primer, and Nuclease-free water.',
      '2. Aliquot the master mix into the wells of a qPCR plate.',
      '3. Add the cDNA template to the appropriate wells. Include a No Template Control (NTC).',
      '4. Seal the plate with an optical adhesive cover and centrifuge briefly.',
      '5. Run the plate in a qPCR machine with standard thermal cycling conditions (e.g., 95°C for 10 min, followed by 40 cycles of 95°C for 15s and 60°C for 1 min).',
      '6. Perform a melt curve analysis to verify amplicon specificity.',
      '7. Analyze the amplification curves to determine the Ct values.'
    ]
  },
  {
    title: 'Loop-Mediated Isothermal Amplification (LAMP)',
    summary: 'Rapid, isothermal amplification for field diagnostics.',
    steps: [
      '1. Prepare the LAMP reaction mix containing Bst DNA Polymerase, FIP/BIP primers, F3/B3 primers, Loop primers (LF/LB), dNTPs, and reaction buffer.',
      '2. Add the crude sap or purified nucleic acid sample to the reaction mix.',
      '3. Incubate the tubes in a heat block or water bath at a constant 65°C for 30-60 minutes.',
      '4. Observe the results visually (e.g., color change using pH-sensitive dyes like Phenol Red or fluorescence under UV light).',
      '5. (Optional) Run the products on an agarose gel to observe the characteristic ladder-like pattern.'
    ]
  },
  {
    title: 'Molecular Cloning (Ligation & Transformation)',
    summary: 'Insert viral amplicon into a vector and transform into E. coli.',
    steps: [
      '1. Set up a ligation reaction using T4 DNA Ligase, the linearized vector, and the purified PCR insert at an appropriate molar ratio (e.g., 1:3).',
      '2. Incubate the ligation mix at room temperature for 10-30 minutes, or at 16°C overnight.',
      '3. Thaw a tube of competent E. coli cells on ice.',
      '4. Add 1-5 μl of the ligation product to the competent cells. Mix gently by flicking the tube.',
      '5. Incubate on ice for 30 minutes.',
      '6. Heat-shock the cells at exactly 42°C in a water bath or heat block for 30-45 seconds.',
      '7. Immediately transfer the tubes back to ice for 2 minutes.',
      '8. Add 250-900 μl of SOC medium and incubate at 37°C for 1 hour with shaking (250 rpm).',
      '9. Spread 50-100 μl of the transformation mix onto LB agar plates containing the appropriate antibiotic (and X-gal/IPTG for blue-white screening).',
      '10. Incubate the plates overnight at 37°C.'
    ]
  },
  {
    title: 'Double Antibody Sandwich ELISA (DAS-ELISA)',
    summary: 'Detect specific viral antigens using a sandwich enzyme-linked immunosorbent assay.',
    steps: [
      '1. Dilute the capture antibody in coating buffer (e.g., carbonate-bicarbonate buffer, pH 9.6).',
      '2. Dispense 100-200 μl of the diluted capture antibody into each well of a microtiter plate.',
      '3. Incubate the plate for 2-4 hours at 37°C or overnight at 4°C.',
      '4. Wash the plate 3-5 times with wash buffer (PBS-Tween 20).',
      '5. Grind infected plant tissue in extraction buffer and dispense 100-200 μl of the sap into the coated wells.',
      '6. Incubate for 2 hours at room temperature or overnight at 4°C.',
      '7. Wash the plate 3-5 times with wash buffer.',
      '8. Add 100-200 μl of the enzyme-conjugated detection antibody to each well.',
      '9. Incubate for 2 hours at room temperature.',
      '10. Wash the plate 3-5 times with wash buffer.',
      '11. Add the appropriate substrate solution (e.g., pNPP for alkaline phosphatase).',
      '12. Incubate in the dark until color develops (15-60 minutes).',
      '13. Read the absorbance at the appropriate wavelength (e.g., 405 nm) using a spectrophotometer.'
    ]
  },
  {
    title: 'Mechanical Sap Inoculation',
    summary: 'Manually transmit a virus to an indicator host plant.',
    steps: [
      '1. Chill a mortar and pestle at 4°C or on ice.',
      '2. Add a small amount of infected plant tissue to the mortar.',
      '3. Add a small volume of chilled inoculation buffer (e.g., 0.05 M potassium phosphate buffer, pH 7.0, sometimes containing antioxidants like sodium sulfite).',
      '4. Grind the tissue thoroughly into a fine slurry.',
      '5. Lightly dust the leaves of a healthy indicator plant with a fine abrasive, such as carborundum (silicon carbide) or celite.',
      '6. Dip a cotton swab, a piece of cheesecloth, or a gloved finger into the infectious sap.',
      '7. Gently rub the sap onto the dusted leaves, supporting the leaf from underneath.',
      '8. After a few minutes, gently rinse the inoculated leaves with distilled water to remove the abrasive and excess buffer.',
      '9. Maintain the plant in a greenhouse or climate chamber and monitor for symptom development.'
    ]
  },
  {
    title: 'Insect Vector Transmission',
    summary: 'Simulate viral transmission using an insect vector (e.g., aphids).',
    steps: [
      '1. Obtain a colony of non-viruliferous insect vectors (e.g., Myzus persicae) reared on healthy plants.',
      '2. Transfer the vectors to an infected source plant using a fine paintbrush or aspirator.',
      '3. Allow the vectors to feed on the infected plant for an appropriate acquisition access period (AAP). This varies depending on the virus (e.g., minutes for non-persistent, hours/days for persistent).',
      '4. Carefully transfer the viruliferous vectors to a healthy test plant inside an insect-proof cage.',
      '5. Allow the vectors to feed for an appropriate inoculation access period (IAP).',
      '6. Remove or kill the vectors using an insecticide.',
      '7. Transfer the test plant to a climate-controlled chamber and monitor for symptom expression over several days or weeks.'
    ]
  }
];

export default function ProtocolEditor({ onExit }) {
  const [protocols, setProtocols] = useState(REAL_PROTOCOLS);
  const [selectedProtocol, setSelectedProtocol] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  
  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newSteps, setNewSteps] = useState(['']);

  const handleAddStep = () => setNewSteps([...newSteps, '']);
  const handleStepChange = (index, value) => {
    const updated = [...newSteps];
    updated[index] = value;
    setNewSteps(updated);
  };
  
  const handleSaveProtocol = () => {
    if (!newTitle) return;
    const customProtocol = {
      title: newTitle,
      summary: newSummary,
      steps: newSteps.filter(s => s.trim() !== '')
    };
    setProtocols([customProtocol, ...protocols]);
    setIsCreating(false);
    setNewTitle('');
    setNewSummary('');
    setNewSteps(['']);
  };

  return (
    <div style={{ height: '100%', background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '1.5rem', background: '#3b82f6', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>Protocol Manual & Custom Editor</h2>
        <button onClick={onExit} style={{ background: 'white', color: '#3b82f6', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Return to Lab</button>
      </div>
      <div style={{ flex: 1, padding: '2rem', display: 'flex', justifyContent: 'center' }}>
         <div style={{ width: '100%', maxWidth: '900px', background: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', padding: '2rem', overflowY: 'auto' }}>
            
            {selectedProtocol ? (
              <div className="animate-fade-in">
                <button 
                  onClick={() => setSelectedProtocol(null)}
                  style={{ background: 'transparent', border: 'none', color: '#3b82f6', cursor: 'pointer', padding: 0, marginBottom: '1rem', fontWeight: 'bold' }}
                >
                  &larr; Back to Library
                </button>
                <h1 style={{ color: '#0f172a', margin: '0 0 0.5rem 0' }}>{selectedProtocol.title}</h1>
                <p style={{ color: '#64748b', fontSize: '1.1rem', marginBottom: '2rem' }}>{selectedProtocol.summary}</p>
                
                <h3 style={{ borderBottom: '2px solid #e2e8f0', paddingBottom: '0.5rem', color: '#1e293b' }}>Procedure</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {selectedProtocol.steps.map((step, idx) => (
                    <div key={idx} style={{ padding: '1rem', background: '#f1f5f9', borderRadius: '6px', fontSize: '0.95rem', color: '#334155' }}>
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="animate-fade-in">
                <h1 style={{ color: '#0f172a', marginTop: 0 }}>Lab 60 Protocol Library</h1>
                <p style={{ color: '#64748b', marginBottom: '2rem' }}>Access highly detailed, real-world standard operating procedures or create your own custom manuals.</p>
                
                <button 
                  className="btn btn-primary" 
                  style={{ marginBottom: '2rem', width: '100%' }}
                  onClick={() => setIsCreating(true)}
                >
                  + Create Custom Protocol
                </button>

                <div style={{ display: 'grid', gap: '1rem' }}>
                   {protocols.map((p, idx) => (
                     <div 
                       key={idx} 
                       onClick={() => setSelectedProtocol(p)}
                       style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s' }}
                       onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.boxShadow = '0 4px 6px rgba(59,130,246,0.1)'; }}
                       onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; }}
                     >
                        <h3 style={{ margin: '0 0 0.5rem 0', color: '#0f172a' }}>{p.title}</h3>
                        <p style={{ fontSize: '0.9rem', color: '#475569', margin: 0 }}>{p.summary}</p>
                     </div>
                   ))}
                </div>
              </div>
            )}

         </div>
      </div>
      
      {/* Creation Modal */}
      {isCreating && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', width: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginTop: 0 }}>Create Custom Protocol</h2>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem' }}>Title</label>
              <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '4px' }} placeholder="e.g. Modified RNA Extraction" />
            </div>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem' }}>Summary</label>
              <textarea value={newSummary} onChange={e => setNewSummary(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '4px', resize: 'vertical' }} placeholder="Brief description of the procedure..." />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem' }}>Procedure Steps</label>
              {newSteps.map((step, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 'bold', marginTop: '0.5rem' }}>{idx + 1}.</span>
                  <textarea value={step} onChange={e => handleStepChange(idx, e.target.value)} style={{ flex: 1, padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '4px', resize: 'vertical' }} placeholder="Describe this step..." />
                </div>
              ))}
              <button onClick={handleAddStep} className="btn btn-secondary" style={{ marginTop: '0.5rem' }}>+ Add Step</button>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setIsCreating(false)} className="btn btn-secondary">Cancel</button>
              <button onClick={handleSaveProtocol} className="btn btn-primary" disabled={!newTitle}>Save to Library</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
