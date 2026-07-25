import { useState, useRef, useEffect } from 'react';

const PIPELINES = {
  fastq: [
    "Initializing FASTQC on raw reads...",
    "Analyzing sequence quality (Phred scores)...",
    "Identifying adapter sequences...",
    "Running Trimmomatic (ILLUMINACLIP:TruSeq3-PE.fa:2:30:10 LEADING:3 TRAILING:3 SLIDINGWINDOW:4:15 MINLEN:36)...",
    "Dropped 4.2% of reads due to low quality.",
    "Trim complete. Output: clean_reads.fastq"
  ],
  assembly: [
    "Loading clean_reads.fastq into memory...",
    "Initializing SPAdes genome assembler (De Novo)...",
    "Constructing de Bruijn graph (k=21,33,55,77)...",
    "Resolving graph bubbles and tips...",
    "Scaffolding contigs...",
    "Assembly complete. N50: 24,500 bp. Largest contig: 145,200 bp.",
    "Output: scaffolds.fasta"
  ],
  blast: [
    "Loading scaffolds.fasta...",
    "Connecting to NCBI GenBank & ICTV Taxonomy Database...",
    "Running BLASTn against nr/nt database...",
    "Aligning sequences...",
    "--- TOP HIT ---",
    "Organism: Tomato spotted wilt orthotospovirus",
    "Taxonomy ID: 1980480",
    "E-value: 0.0",
    "Identity: 99.8%",
    "Conclusion: High confidence viral match."
  ],
  primer: [
    "Target: Tomato spotted wilt orthotospovirus (N gene)...",
    "Analyzing conserved regions...",
    "Designing degenerate primers for qPCR...",
    "Evaluating Tm, GC content, and secondary structures...",
    "--- RESULTS ---",
    "Forward: 5'-ATCAAGCCTTCTGAAAGTCAT-3' (Tm: 58.2°C)",
    "Reverse: 5'-TCTCATTCATCTCAAATCTTC-3' (Tm: 57.8°C)",
    "TaqMan Probe: 5'-FAM-TGCTTGCCGCAAACCA-BHQ1-3'",
    "Ready for synthesis."
  ],
  transcriptomics: [
    "Loading host RNA-seq dataset (infected vs mock)...",
    "Mapping reads to reference host genome (STAR aligner)...",
    "Quantifying transcript abundance (featureCounts)...",
    "Running differential expression analysis (DESeq2)...",
    "--- RESULTS ---",
    "Upregulated: PR1, PDF1.2 (Salicylic acid & Jasmonic acid defense pathways activated)",
    "Downregulated: RBCS (Photosynthesis suppressed)",
    "Identifying viral-derived sRNAs (vsiRNAs)...",
    "High accumulation of 21-nt and 22-nt vsiRNAs detected mapping to viral genome.",
    "Analysis complete."
  ]
};

export default function BioinformaticsTerminal({ onExit }) {
  const [logs, setLogs] = useState(["Welcome to the Bioinformatics Terminal.", "root@lab60:~$ "]);
  const [isRunning, setIsRunning] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const runPipeline = (type) => {
    if (isRunning) return;
    setIsRunning(true);
    setLogs(prev => [...prev, `Executing pipeline: ${type}...`]);
    
    const pipeline = PIPELINES[type];
    let i = 0;
    
    const interval = setInterval(() => {
      if (i < pipeline.length) {
        setLogs(prev => [...prev, pipeline[i]]);
        i++;
      } else {
        clearInterval(interval);
        setLogs(prev => [...prev, "root@lab60:~$ "]);
        setIsRunning(false);
      }
    }, 800); // 800ms per line
  };

  return (
    <div style={{ height: '100%', background: '#0f172a', color: '#10b981', fontFamily: 'monospace', padding: '2rem', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '1px solid #1e293b', paddingBottom: '1rem' }}>
        <h2 style={{ margin: 0 }}>Terminal // Computational Virology & Bioinformatics</h2>
        <button onClick={onExit} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>POWER OFF</button>
      </div>
      <div style={{ flex: 1, display: 'flex', gap: '2rem', minHeight: 0 }}>
         <div style={{ width: '250px', background: '#1e293b', padding: '1rem', borderRadius: '8px' }}>
            <h3 style={{ color: '#38bdf8', fontSize: '1rem', marginTop: 0 }}>Pipelines</h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
               <li onClick={() => runPipeline('fastq')} style={{ cursor: isRunning ? 'not-allowed' : 'pointer', padding: '0.5rem', background: '#334155', borderRadius: '4px', opacity: isRunning ? 0.5 : 1 }}>&gt; FASTQ Quality Trim</li>
               <li onClick={() => runPipeline('assembly')} style={{ cursor: isRunning ? 'not-allowed' : 'pointer', padding: '0.5rem', background: '#334155', borderRadius: '4px', opacity: isRunning ? 0.5 : 1 }}>&gt; De Novo Assembly</li>
               <li onClick={() => runPipeline('blast')} style={{ cursor: isRunning ? 'not-allowed' : 'pointer', padding: '0.5rem', background: '#334155', borderRadius: '4px', opacity: isRunning ? 0.5 : 1 }}>&gt; BLAST (NCBI/ICTV)</li>
               <li onClick={() => runPipeline('primer')} style={{ cursor: isRunning ? 'not-allowed' : 'pointer', padding: '0.5rem', background: '#334155', borderRadius: '4px', opacity: isRunning ? 0.5 : 1 }}>&gt; Primer Design</li>
               <li onClick={() => runPipeline('transcriptomics')} style={{ cursor: isRunning ? 'not-allowed' : 'pointer', padding: '0.5rem', background: '#334155', borderRadius: '4px', opacity: isRunning ? 0.5 : 1 }}>&gt; Transcriptomics</li>
            </ul>
         </div>
         <div style={{ flex: 1, background: '#020617', padding: '1rem', borderRadius: '8px', border: '1px solid #334155', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            {logs.map((log, idx) => (
              <p key={idx} style={{ margin: '0 0 0.5rem 0', wordBreak: 'break-all' }}>
                {log === "root@lab60:~$ " ? (
                  <span><span style={{color: '#38bdf8'}}>root@lab60</span>:<span style={{color: '#94a3b8'}}>~</span>$ <span className="blink">_</span></span>
                ) : log}
              </p>
            ))}
            <div ref={endRef} />
         </div>
      </div>
      <style>{`
        .blink { animation: blinker 1s linear infinite; }
        @keyframes blinker { 50% { opacity: 0; } }
      `}</style>
    </div>
  );
}
