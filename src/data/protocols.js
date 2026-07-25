export const PROTOCOLS = {
  rna_isolation: {
    id: 'rna_isolation',
    name: 'DNA/RNA Isolation',
    description: 'Extract total nucleic acids from plant tissue.',
    steps: [
      { id: 'lysis', label: 'Add Lysis Buffer', tool: 'pipette', target: 'sample_tube', validState: 'empty', nextState: 'lysed' },
      { id: 'centrifuge', label: 'Centrifuge Sample', tool: 'hand', target: 'centrifuge', validState: 'lysed', nextState: 'pelleted' },
      { id: 'transfer', label: 'Transfer Supernatant', tool: 'pipette', target: 'spin_column', validState: 'pelleted', nextState: 'bound' },
      { id: 'wash', label: 'Add Wash Buffer', tool: 'pipette', target: 'spin_column', validState: 'bound', nextState: 'washed' },
      { id: 'elute', label: 'Elute RNA/DNA', tool: 'pipette', target: 'elution_tube', validState: 'washed', nextState: 'eluted' }
    ],
    equipment: ['pipette', 'centrifuge', 'sample_tube', 'spin_column', 'elution_tube']
  },
  cdna_synthesis: {
    id: 'cdna_synthesis',
    name: 'cDNA Synthesis',
    description: 'Reverse transcribe RNA into cDNA.',
    steps: [
      { id: 'add_rna', label: 'Add Purified RNA', tool: 'pipette', target: 'pcr_tube', validState: 'empty', nextState: 'rna_added' },
      { id: 'add_rt', label: 'Add RT Enzyme Mix', tool: 'pipette', target: 'pcr_tube', validState: 'rna_added', nextState: 'mix_ready' },
      { id: 'incubate', label: 'Incubate (Thermocycler)', tool: 'hand', target: 'thermocycler', validState: 'mix_ready', nextState: 'cdna_ready' }
    ],
    equipment: ['pipette', 'thermocycler', 'pcr_tube']
  },
  pcr: {
    id: 'pcr',
    name: 'PCR',
    description: 'Amplify target DNA sequence.',
    steps: [
      { id: 'master_mix', label: 'Prepare Master Mix', tool: 'pipette', target: 'pcr_tube', validState: 'empty', nextState: 'mix_ready' },
      { id: 'add_dna', label: 'Add DNA Template', tool: 'pipette', target: 'pcr_tube', validState: 'mix_ready', nextState: 'reaction_ready' },
      { id: 'thermocycle', label: 'Run Thermocycler (35 cycles)', tool: 'hand', target: 'thermocycler', validState: 'reaction_ready', nextState: 'amplified' }
    ],
    equipment: ['pipette', 'thermocycler', 'pcr_tube']
  },
  qpcr: {
    id: 'qpcr',
    name: 'Quantitative PCR (qPCR)',
    description: 'Real-time amplification and quantification.',
    steps: [
      { id: 'sybr_mix', label: 'Load SYBR Green Mix', tool: 'pipette', target: 'qpcr_plate', validState: 'empty', nextState: 'mix_ready' },
      { id: 'add_cdna', label: 'Load cDNA Samples', tool: 'pipette', target: 'qpcr_plate', validState: 'mix_ready', nextState: 'plate_ready' },
      { id: 'run_qpcr', label: 'Run qPCR Cycler', tool: 'hand', target: 'qpcr_machine', validState: 'plate_ready', nextState: 'data_ready' }
    ],
    equipment: ['pipette', 'qpcr_machine', 'qpcr_plate']
  },
  lamp: {
    id: 'lamp',
    name: 'LAMP Assay',
    description: 'Loop-Mediated Isothermal Amplification for rapid field diagnostics.',
    steps: [
      { id: 'lamp_mix', label: 'Prepare LAMP Mix (Bst Poly)', tool: 'pipette', target: 'pcr_tube', validState: 'empty', nextState: 'mix_ready' },
      { id: 'add_sample', label: 'Add Crude Sap', tool: 'pipette', target: 'pcr_tube', validState: 'mix_ready', nextState: 'reaction_ready' },
      { id: 'isothermal', label: 'Incubate at 65°C', tool: 'hand', target: 'heat_block', validState: 'reaction_ready', nextState: 'color_change' }
    ],
    equipment: ['pipette', 'heat_block', 'pcr_tube']
  },
  cloning: {
    id: 'cloning',
    name: 'Molecular Cloning',
    description: 'Ligate viral amplicon into vector and transform.',
    steps: [
      { id: 'ligation', label: 'Set up Ligation (T4 Ligase)', tool: 'pipette', target: 'sample_tube', validState: 'empty', nextState: 'ligated' },
      { id: 'transformation', label: 'Heat-shock Transformation', tool: 'hand', target: 'heat_block', validState: 'ligated', nextState: 'transformed' },
      { id: 'plating', label: 'Plate on X-Gal/IPTG Agar', tool: 'pipette', target: 'petri_dish', validState: 'transformed', nextState: 'colonies_grown' }
    ],
    equipment: ['pipette', 'heat_block', 'sample_tube', 'petri_dish']
  },
  elisa: {
    id: 'elisa',
    name: 'DAS-ELISA',
    description: 'Double Antibody Sandwich ELISA.',
    steps: [
      { id: 'coat', label: 'Coat Plate with Capture Ab', tool: 'pipette', target: 'microplate', validState: 'empty', nextState: 'coated' },
      { id: 'wash1', label: 'Wash Plate 3x', tool: 'hand', target: 'microplate', validState: 'coated', nextState: 'washed1' },
      { id: 'load_sap', label: 'Load Plant Sap', tool: 'pipette', target: 'microplate', validState: 'washed1', nextState: 'sap_loaded' },
      { id: 'wash2', label: 'Wash Plate 3x', tool: 'hand', target: 'microplate', validState: 'sap_loaded', nextState: 'washed2' },
      { id: 'add_conjugate', label: 'Add Enzyme Conjugate', tool: 'pipette', target: 'microplate', validState: 'washed2', nextState: 'conjugate_loaded' },
      { id: 'read', label: 'Read Spectrophotometer', tool: 'hand', target: 'spectrophotometer', validState: 'conjugate_loaded', nextState: 'results_ready' }
    ],
    equipment: ['pipette', 'spectrophotometer', 'microplate']
  },
  gel_electrophoresis: {
    id: 'gel_electrophoresis',
    name: 'Gel Electrophoresis',
    description: 'Separate nucleic acids by size using an agarose matrix.',
    steps: [
      { id: 'melt_agarose', label: 'Microwave Agarose Solution', tool: 'hand', target: 'flask', validState: 'empty', nextState: 'melted' },
      { id: 'cast_gel', label: 'Pour into Casting Tray', tool: 'hand', target: 'flask', validState: 'melted', nextState: 'gel_cast' },
      { id: 'load_sample', label: 'Load DNA Samples', tool: 'pipette', target: 'gel_tray', validState: 'gel_cast', nextState: 'samples_loaded' },
      { id: 'run_gel', label: 'Apply Voltage (100V)', tool: 'hand', target: 'power_supply', validState: 'samples_loaded', nextState: 'gel_run' },
      { id: 'image_gel', label: 'Image in Gel Doc', tool: 'hand', target: 'gel_doc', validState: 'gel_run', nextState: 'imaged' }
    ],
    equipment: ['pipette', 'flask', 'gel_tray', 'power_supply', 'gel_doc']
  },
  mechanical_inoculation: {
    id: 'mechanical_inoculation',
    name: 'Mechanical Inoculation',
    description: 'Manually transmit virus via sap rubbing on indicator host.',
    steps: [
      { id: 'add_buffer', label: 'Add chilled Phosphate Buffer', tool: 'pipette', target: 'mortar', validState: 'empty', nextState: 'buffer_added' },
      { id: 'grind', label: 'Grind Infected Tissue', tool: 'hand', target: 'mortar', validState: 'buffer_added', nextState: 'sap_ready' },
      { id: 'add_carb', label: 'Dust Carborundum', tool: 'hand', target: 'indicator_plant', validState: 'sap_ready', nextState: 'dusted' },
      { id: 'rub', label: 'Rub Sap onto Leaves', tool: 'pipette', target: 'indicator_plant', validState: 'dusted', nextState: 'inoculated' },
      { id: 'rinse', label: 'Rinse with DI Water', tool: 'hand', target: 'indicator_plant', validState: 'inoculated', nextState: 'incubation_ready' }
    ],
    equipment: ['pipette', 'mortar', 'indicator_plant']
  },
  vector_transmission: {
    id: 'vector_transmission',
    name: 'Vector Transmission',
    description: 'Simulate persistent transmission via insect vectors.',
    steps: [
      { id: 'rear_vector', label: 'Rear Aphids on Infected Plant', tool: 'hand', target: 'insect_cage', validState: 'empty', nextState: 'vectors_acquired' },
      { id: 'transfer', label: 'Transfer to Healthy Plant', tool: 'hand', target: 'insect_cage', validState: 'vectors_acquired', nextState: 'vectors_transferred' },
      { id: 'incubate', label: 'Incubate in Climate Chamber', tool: 'hand', target: 'climate_chamber', validState: 'vectors_transferred', nextState: 'symptoms_observed' }
    ],
    equipment: ['insect_cage', 'climate_chamber']
  }
};
