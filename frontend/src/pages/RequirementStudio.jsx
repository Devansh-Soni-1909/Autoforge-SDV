// import { useState } from 'react'
// import { motion, AnimatePresence } from 'framer-motion'
// import { generateArtifacts } from '../services/api'

// const SAMPLE_REQUIREMENTS = [
//   "Vehicle shall monitor battery temperature and alert driver if > 60°C",
//   "Brake-by-wire system shall respond within 50ms with ASIL-D redundancy",
//   "TPMS shall alert when any tire pressure drops below 28 PSI",
//   "Engine control unit shall log all fault codes with ISO 8601 timestamps",
// ]

// const ASIL_COLORS = {
//   'ASIL-D': 'text-red-400 border-red-500/40 bg-red-500/10',
//   'ASIL-C': 'text-orange-400 border-orange-500/40 bg-orange-500/10',
//   'ASIL-B': 'text-amber-400 border-amber-500/40 bg-amber-500/10',
//   'ASIL-A': 'text-yellow-400 border-yellow-500/40 bg-yellow-500/10',
//   'QM':     'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
// }

// function ProgressStep({ label, active, done, step }) {
//   return (
//     <div className={`flex items-center gap-2 text-xs font-mono transition-all duration-500 ${done ? 'text-emerald-400' : active ? 'text-cyan-400' : 'text-slate-600'}`}>
//       <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs transition-all duration-500
//         ${done ? 'border-emerald-500 bg-emerald-500/20' : active ? 'border-cyan-400 bg-cyan-400/20' : 'border-slate-700 bg-transparent'}`}>
//         {done ? '✓' : active ? (
//           <motion.div className="w-2 h-2 bg-cyan-400 rounded-full" animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} />
//         ) : step}
//       </div>
//       {label}
//     </div>
//   )
// }

// export default function RequirementStudio() {
//   const [requirement, setRequirement] = useState('')
//   const [deterministic, setDeterministic] = useState(false)
//   const [loading, setLoading] = useState(false)
//   const [result, setResult] = useState(null)
//   const [error, setError] = useState(null)
//   const [activeStep, setActiveStep] = useState(-1)

//   const STEPS = [
//     'Parsing requirement text',
//     'Assigning safety classification',
//     'Refining with AI engine',
//     'Generating architecture',
//     'Synthesizing microservices',
//     'Building test suites',
//     'Running verification loop',
//     'Compliance analysis',
//   ]

//   const handleGenerate = async () => {
//     if (!requirement.trim()) return
//     setLoading(true)
//     setError(null)
//     setResult(null)
//     setActiveStep(0)

//     // Animate steps
//     for (let i = 0; i < STEPS.length; i++) {
//       await new Promise(r => setTimeout(r, 600))
//       setActiveStep(i + 1)
//     }

//     try {
//       const data = await generateArtifacts(requirement, deterministic)
//       setResult(data)
//     } catch (e) {
//       setError(e.response?.data?.detail || e.message || 'Generation failed')
//     } finally {
//       setLoading(false)
//       setActiveStep(-1)
//     }
//   }

//   return (
//     <div className="max-w-screen-2xl mx-auto px-6 py-8">
//       <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
//         <div className="text-xs font-mono text-cyan-500/40 tracking-widest mb-2">AUTOFORGE-SDV // REQUIREMENT STUDIO</div>
//         <h1 className="font-display text-3xl font-bold text-white">
//           REQUIREMENT <span className="neon-text">STUDIO</span>
//         </h1>
//         <p className="text-slate-400 mt-1">Transform natural language into ISO 26262-compliant engineering artifacts</p>
//       </motion.div>

//       <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
//         {/* Input Panel */}
//         <motion.div
//           initial={{ opacity: 0, x: -20 }}
//           animate={{ opacity: 1, x: 0 }}
//           transition={{ delay: 0.1 }}
//           className="xl:col-span-3 space-y-5"
//         >
//           <div className="glass-card rounded-xl p-6">
//             <label className="block text-xs font-display text-cyan-400 tracking-widest mb-3">
//               ◆ REQUIREMENT INPUT
//             </label>
//             <textarea
//               value={requirement}
//               onChange={e => setRequirement(e.target.value)}
//               placeholder="Enter vehicle safety requirement in natural language...&#10;&#10;Example: Vehicle shall monitor battery temperature and alert driver if temperature exceeds 60°C"
//               className="w-full h-40 bg-black/40 border border-slate-700/50 rounded-lg p-4 text-slate-200 font-body text-sm placeholder-slate-600 resize-none focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
//             />

//             {/* Sample requirements */}
//             <div className="mt-3">
//               <div className="text-xs font-mono text-slate-500 mb-2">SAMPLE REQUIREMENTS:</div>
//               <div className="flex flex-wrap gap-2">
//                 {SAMPLE_REQUIREMENTS.map((s, i) => (
//                   <button
//                     key={i}
//                     onClick={() => setRequirement(s)}
//                     className="text-xs px-3 py-1.5 rounded border border-slate-700/50 text-slate-400 hover:border-cyan-500/40 hover:text-cyan-400 transition-all font-mono truncate max-w-xs"
//                   >
//                     {s.slice(0, 45)}...
//                   </button>
//                 ))}
//               </div>
//             </div>

//             {/* Controls */}
//             <div className="flex items-center justify-between mt-5">
//               <label className="flex items-center gap-3 cursor-pointer group">
//                 <div
//                   onClick={() => setDeterministic(d => !d)}
//                   className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer
//                     ${deterministic ? 'bg-cyan-500/40 border-cyan-400' : 'bg-slate-800 border-slate-600'} border`}
//                 >
//                   <motion.div
//                     animate={{ x: deterministic ? 24 : 2 }}
//                     transition={{ type: 'spring', stiffness: 300, damping: 25 }}
//                     className={`absolute top-0.5 w-4 h-4 rounded-full transition-colors duration-300
//                       ${deterministic ? 'bg-cyan-400' : 'bg-slate-500'}`}
//                   />
//                 </div>
//                 <div>
//                   <div className="text-xs font-display text-slate-300 tracking-wider">DETERMINISTIC MODE</div>
//                   <div className="text-xs font-mono text-slate-500">Hash-seeded · reproducible output</div>
//                 </div>
//               </label>

//               <motion.button
//                 whileHover={{ scale: 1.02 }}
//                 whileTap={{ scale: 0.98 }}
//                 onClick={handleGenerate}
//                 disabled={loading || !requirement.trim()}
//                 className="btn-forge px-6 py-3 rounded-lg text-sm font-bold tracking-widest disabled:opacity-40 disabled:cursor-not-allowed"
//               >
//                 {loading ? (
//                   <span className="flex items-center gap-2">
//                     <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>⟳</motion.span>
//                     GENERATING...
//                   </span>
//                 ) : (
//                   '⚡ GENERATE ARTIFACTS'
//                 )}
//               </motion.button>
//             </div>
//           </div>

//           {/* Pipeline progress */}
//           <AnimatePresence>
//             {loading && (
//               <motion.div
//                 initial={{ opacity: 0, height: 0 }}
//                 animate={{ opacity: 1, height: 'auto' }}
//                 exit={{ opacity: 0, height: 0 }}
//                 className="glass-card rounded-xl p-6 overflow-hidden"
//               >
//                 <div className="text-xs font-display text-cyan-400 tracking-widest mb-4">◈ PIPELINE EXECUTION</div>
//                 <div className="grid grid-cols-2 gap-3">
//                   {STEPS.map((s, i) => (
//                     <ProgressStep key={i} label={s} step={i + 1} active={activeStep === i} done={activeStep > i} />
//                   ))}
//                 </div>
//                 <div className="mt-4 h-1 bg-slate-800 rounded-full overflow-hidden">
//                   <motion.div
//                     className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
//                     animate={{ width: `${Math.min(100, (activeStep / STEPS.length) * 100)}%` }}
//                     transition={{ duration: 0.5 }}
//                   />
//                 </div>
//               </motion.div>
//             )}
//           </AnimatePresence>

//           {/* Error */}
//           <AnimatePresence>
//             {error && (
//               <motion.div
//                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
//                 className="glass-card rounded-xl p-4 border-red-500/30 bg-red-500/5 text-red-400 text-sm font-mono"
//               >
//                 ✗ {error}
//               </motion.div>
//             )}
//           </AnimatePresence>

//           {/* Result: refined requirement */}
//           <AnimatePresence>
//             {result && (
//               <motion.div
//                 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
//                 className="glass-card rounded-xl p-6 space-y-4"
//               >
//                 <div className="text-xs font-display text-cyan-400 tracking-widest">◈ REFINED REQUIREMENT</div>
//                 <div className="terminal p-4 rounded-lg text-xs font-mono text-emerald-300 leading-relaxed">
//                   <span className="text-cyan-500">$ </span>{result.refined_requirement}
//                 </div>

//                 <div className="grid grid-cols-3 gap-3 mt-4">
//                   <div className="text-center p-3 rounded-lg bg-slate-900/50 border border-slate-800">
//                     <div className={`text-sm font-display font-bold ${ASIL_COLORS[result.safety_level]?.split(' ')[0] || 'text-cyan-400'}`}>
//                       {result.safety_level}
//                     </div>
//                     <div className="text-xs text-slate-500 font-mono mt-1">SAFETY LEVEL</div>
//                   </div>
//                   <div className="text-center p-3 rounded-lg bg-slate-900/50 border border-slate-800">
//                     <div className="text-sm font-display font-bold text-emerald-400">
//                       {Math.round(result.confidence_score * 100)}%
//                     </div>
//                     <div className="text-xs text-slate-500 font-mono mt-1">AI CONFIDENCE</div>
//                   </div>
//                   <div className="text-center p-3 rounded-lg bg-slate-900/50 border border-slate-800">
//                     <div className="text-sm font-display font-bold text-purple-400">
//                       {result.services?.length || 0}
//                     </div>
//                     <div className="text-xs text-slate-500 font-mono mt-1">SERVICES GEN</div>
//                   </div>
//                 </div>
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </motion.div>

//         {/* Results Panel */}
//         <motion.div
//           initial={{ opacity: 0, x: 20 }}
//           animate={{ opacity: 1, x: 0 }}
//           transition={{ delay: 0.2 }}
//           className="xl:col-span-2 space-y-4"
//         >
//           {result ? (
//             <>
//               {/* Requirement ID */}
//               <div className="glass-card rounded-xl p-4">
//                 <div className="text-xs font-display text-cyan-400 tracking-widest mb-2">◆ REQUIREMENT ID</div>
//                 <div className="font-mono text-sm text-white bg-black/30 px-3 py-2 rounded border border-cyan-500/20">
//                   {result.requirement_id}
//                 </div>
//               </div>

//               {/* Services */}
//               <div className="glass-card rounded-xl p-4">
//                 <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">◇ GENERATED SERVICES</div>
//                 <div className="space-y-2">
//                   {result.services?.map((svc, i) => (
//                     <motion.div
//                       key={i}
//                       initial={{ opacity: 0, x: 10 }}
//                       animate={{ opacity: 1, x: 0 }}
//                       transition={{ delay: i * 0.1 }}
//                       className="flex items-center gap-2 px-3 py-2 rounded bg-cyan-500/5 border border-cyan-500/20"
//                     >
//                       <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
//                       <span className="text-xs font-mono text-slate-300">{svc}</span>
//                     </motion.div>
//                   ))}
//                 </div>
//               </div>

//               {/* Verification summary */}
//               <div className="glass-card rounded-xl p-4">
//                 <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">◉ VERIFICATION RESULT</div>
//                 <div className="space-y-2">
//                   <div className="flex justify-between items-center">
//                     <span className="text-xs font-mono text-slate-400">Test Status</span>
//                     <span className={`px-2 py-0.5 rounded text-xs font-mono ${result.verification?.test_status === 'PASSED' ? 'badge-passed' : 'badge-failed'}`}>
//                       {result.verification?.test_status}
//                     </span>
//                   </div>
//                   <div className="flex justify-between items-center">
//                     <span className="text-xs font-mono text-slate-400">Coverage</span>
//                     <span className="text-xs font-mono text-emerald-400">{result.verification?.coverage}%</span>
//                   </div>
//                   <div className="flex justify-between items-center">
//                     <span className="text-xs font-mono text-slate-400">Retries Used</span>
//                     <span className="text-xs font-mono text-slate-300">{result.verification?.retries_used}/2</span>
//                   </div>
//                   <div className="flex justify-between items-center">
//                     <span className="text-xs font-mono text-slate-400">Compliance</span>
//                     <span className="text-xs font-mono text-purple-400">{result.compliance?.score}%</span>
//                   </div>
//                 </div>
//               </div>

//               {/* Traceability */}
//               <div className="glass-card rounded-xl p-4">
//                 <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">◈ TRACEABILITY MAP</div>
//                 <div className="space-y-1.5 text-xs font-mono text-slate-400">
//                   <div className="flex gap-2"><span className="text-cyan-500">→</span> {result.requirement_id}</div>
//                   {result.services?.map((s, i) => (
//                     <div key={i} className="flex gap-2 pl-4"><span className="text-purple-500">→</span> {s}</div>
//                   ))}
//                   <div className="flex gap-2 pl-8"><span className="text-emerald-500">→</span> test_{result.services?.[0]?.toLowerCase().replace(/service/g, '_service')}</div>
//                 </div>
//               </div>

//               {/* Threshold info */}
//               <div className="glass-card rounded-xl p-4">
//                 <div className="text-xs font-display text-cyan-400 tracking-widest mb-2">⚙ THRESHOLD CONFIG</div>
//                 <div className="flex items-center gap-2">
//                   <span className="text-2xl font-display font-bold text-amber-400">{result.threshold}°C</span>
//                   <span className="text-xs font-mono text-slate-500">configurable via OTA</span>
//                 </div>
//               </div>
//             </>
//           ) : (
//             <div className="glass-card rounded-xl p-8 flex flex-col items-center justify-center text-center h-64">
//               <div className="text-4xl mb-4 opacity-20">◆</div>
//               <div className="text-slate-500 text-sm font-mono">Enter a requirement and click</div>
//               <div className="text-slate-500 text-sm font-mono">GENERATE ARTIFACTS to begin</div>
//             </div>
//           )}
//         </motion.div>
//       </div>
//     </div>
//   )
// }

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { generateArtifacts } from "../services/api";
import { useAppContext } from "../context/AppContext";

const EXAMPLE_REQUIREMENTS = [
  "Vehicle shall monitor battery temperature and alert driver if > 60°C",
  "Brake-by-wire system shall respond within 50ms with ASIL-D redundancy",
  "TPMS shall alert when any tire pressure drops below 28 PSI",
  "Engine control unit shall log all fault codes with ISO 8601 timestamps",
];

const ASIL_COLORS = {
  "ASIL-D": "text-red-400",
  "ASIL-C": "text-orange-400",
  "ASIL-B": "text-amber-400",
  "ASIL-A": "text-yellow-400",
  QM: "text-emerald-400",
};

const STEPS = [
  "Parsing requirement text",
  "Assigning safety classification",
  "Refining with AI engine",
  "Generating architecture",
  "Synthesizing microservices",
  "Building test suites",
  "Running verification loop",
  "Compliance analysis",
];

function toSnake(name) {
  return name
    .replace(/([A-Z])/g, (m) => "_" + m.toLowerCase())
    .replace(/^_/, "");
}

function ProgressStep({ label, active, done, step }) {
  return (
    <div
      className={`flex items-center gap-2 text-xs font-mono transition-all duration-300
      ${done ? "text-emerald-400" : active ? "text-cyan-400" : "text-slate-600"}`}
    >
      <div
        className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs flex-shrink-0 transition-all duration-300
        ${done ? "border-emerald-500 bg-emerald-500/20" : active ? "border-cyan-400 bg-cyan-400/20" : "border-slate-700"}`}
      >
        {done ? (
          "✓"
        ) : active ? (
          <motion.div
            className="w-2 h-2 bg-cyan-400 rounded-full"
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
          />
        ) : (
          step
        )}
      </div>
      <span>{label}</span>
    </div>
  );
}

function CodeViewer({ title, code, accentColor = "cyan" }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(code || "").catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="glass-card rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800/80 bg-black/30">
        <span className={`text-xs font-mono text-${accentColor}-400`}>
          {title}
        </span>
        <button
          onClick={copy}
          className="text-xs font-mono text-slate-500 hover:text-slate-300 border border-slate-700/50 px-2 py-0.5 rounded transition-all"
        >
          {copied ? "✓ COPIED" : "COPY"}
        </button>
      </div>
      <pre className="p-4 text-xs font-mono leading-relaxed overflow-auto max-h-80 text-slate-300 bg-black/40 whitespace-pre-wrap">
        {code || "# No code generated yet"}
      </pre>
    </div>
  );
}

export default function RequirementStudio() {
  const { setGenerationResult } = useAppContext();
  const [requirement, setRequirement] = useState("");
  const [deterministic, setDeterministic] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeStep, setActiveStep] = useState(-1);
  const [activeTab, setActiveTab] = useState("OVERVIEW");
  const [selectedService, setSelectedService] = useState(0);

  const handleGenerate = async () => {
    if (!requirement.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveStep(0);
    setActiveTab("OVERVIEW");
    setSelectedService(0);

    // Fire API call immediately — no waiting for animation
    const apiPromise = generateArtifacts(requirement, deterministic);

    // Animate pipeline steps in parallel (300ms each = 2.4s)
    const animateSteps = async () => {
      for (let i = 0; i < STEPS.length; i++) {
        setActiveStep(i);
        await new Promise((r) => setTimeout(r, 300));
      }
      setActiveStep(STEPS.length);
    };

    try {
      const [data] = await Promise.all([apiPromise, animateSteps()]);
      // Backend may return an error payload instead of throwing
      if (data?.error) {
        throw new Error(data.error);
      }
      setResult(data);
      // Persist to shared context so other pages (Architecture, Verification, Dashboard) can use it
      setGenerationResult(data);
    } catch (e) {
      setError(
        e.response?.data?.detail ||
          e.message ||
          "Generation failed — is the backend running on localhost:8000?",
      );
    } finally {
      setLoading(false);
      setActiveStep(-1);
    }
  };

  const RESULT_TABS = ["OVERVIEW", "CODE", "TESTS", "TRACEABILITY"];

  return (
    <div className="max-w-screen-2xl mx-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="text-xs font-mono text-cyan-500/40 tracking-widest mb-2">
          AUTOFORGE-SDV // REQUIREMENT STUDIO
        </div>
        <h1 className="font-display text-3xl font-bold text-white">
          REQUIREMENT <span className="neon-text">STUDIO</span>
        </h1>
        <p className="text-slate-400 mt-1">
          Transform natural language into ISO 26262-compliant engineering
          artifacts
        </p>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* LEFT: Input */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="xl:col-span-3 space-y-5"
        >
          <div className="glass-card rounded-xl p-6">
            <label className="block text-xs font-display text-cyan-400 tracking-widest mb-3">
              ◆ REQUIREMENT INPUT
            </label>
            <textarea
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              placeholder={
                "Enter vehicle safety requirement in natural language...\n\nExample: Vehicle shall monitor battery temperature and alert driver if temperature exceeds 60°C"
              }
              className="w-full h-36 bg-black/40 border border-slate-700/50 rounded-lg p-4 text-slate-200 font-mono text-sm placeholder-slate-600 resize-none focus:outline-none focus:border-cyan-500/50 transition-all"
            />

            <div className="mt-3">
              <div className="text-xs font-mono text-slate-500 mb-2">
                SAMPLE REQUIREMENTS:
              </div>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_REQUIREMENTS.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setRequirement(s)}
                    className="text-xs px-3 py-1.5 rounded border border-slate-700/50 text-slate-400 hover:border-cyan-500/40 hover:text-cyan-400 transition-all font-mono truncate max-w-xs"
                  >
                    {s.slice(0, 42)}…
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between mt-5">
              <div
                className="flex items-center gap-3 cursor-pointer"
                onClick={() => setDeterministic((d) => !d)}
              >
                <div
                  className={`w-11 h-6 rounded-full relative transition-all duration-300 border
                  ${deterministic ? "bg-cyan-500/30 border-cyan-400/60" : "bg-slate-800 border-slate-600"}`}
                >
                  <motion.div
                    animate={{ x: deterministic ? 22 : 2 }}
                    transition={{ type: "spring", stiffness: 400, damping: 28 }}
                    className={`absolute top-0.5 w-4 h-4 rounded-full ${deterministic ? "bg-cyan-400" : "bg-slate-500"}`}
                  />
                </div>
                <div>
                  <div className="text-xs font-display text-slate-300 tracking-wider">
                    DETERMINISTIC MODE
                  </div>
                  <div className="text-xs font-mono text-slate-500">
                    Hash-seeded · reproducible output
                  </div>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleGenerate}
                disabled={loading || !requirement.trim()}
                className="btn-forge px-6 py-3 rounded-lg text-sm font-bold tracking-widest disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{
                        repeat: Infinity,
                        duration: 1,
                        ease: "linear",
                      }}
                    >
                      ⟳
                    </motion.span>
                    GENERATING...
                  </span>
                ) : (
                  "⚡ GENERATE ARTIFACTS"
                )}
              </motion.button>
            </div>
          </div>

          {/* Pipeline progress */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="glass-card rounded-xl p-6 overflow-hidden"
              >
                <div className="text-xs font-display text-cyan-400 tracking-widest mb-4">
                  ◈ PIPELINE EXECUTION
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {STEPS.map((s, i) => (
                    <ProgressStep
                      key={i}
                      label={s}
                      step={i + 1}
                      active={activeStep === i}
                      done={activeStep > i}
                    />
                  ))}
                </div>
                <div className="mt-4 h-1 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                    animate={{
                      width: `${Math.min(100, (activeStep / STEPS.length) * 100)}%`,
                    }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card rounded-xl p-4 border border-red-500/30 bg-red-500/5 text-red-400 text-sm font-mono"
              >
                ✗ {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Refined requirement */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-xl p-6 space-y-4"
              >
                <div className="text-xs font-display text-cyan-400 tracking-widest">
                  ◈ REFINED REQUIREMENT
                </div>
                <div className="terminal p-4 rounded-lg text-xs font-mono text-emerald-300 leading-relaxed">
                  <span className="text-cyan-500">$ </span>
                  {result.refined_requirement}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="text-center p-3 rounded-lg bg-slate-900/50 border border-slate-800">
                    <div
                      className={`text-sm font-display font-bold ${ASIL_COLORS[result.safety_level] || "text-cyan-400"}`}
                    >
                      {result.safety_level}
                    </div>
                    <div className="text-xs text-slate-500 font-mono mt-1">
                      SAFETY LEVEL
                    </div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-slate-900/50 border border-slate-800">
                    <div className="text-sm font-display font-bold text-emerald-400">
                      {Math.round(result.confidence_score * 100)}%
                    </div>
                    <div className="text-xs text-slate-500 font-mono mt-1">
                      AI CONFIDENCE
                    </div>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-slate-900/50 border border-slate-800">
                    <div className="text-sm font-display font-bold text-purple-400">
                      {result.services?.length || 0}
                    </div>
                    <div className="text-xs text-slate-500 font-mono mt-1">
                      SERVICES GEN
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* RIGHT: Results panel with tabs */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="xl:col-span-2"
        >
          {result ? (
            <div className="space-y-3">
              <div className="flex gap-1 flex-wrap">
                {RESULT_TABS.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1.5 rounded text-xs font-display tracking-wider transition-all border
                      ${
                        activeTab === tab
                          ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/40"
                          : "text-slate-500 border-transparent hover:text-slate-300"
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-3"
                >
                  {/* OVERVIEW */}
                  {activeTab === "OVERVIEW" && (
                    <>
                      <div className="glass-card rounded-xl p-4">
                        <div className="text-xs font-display text-cyan-400 tracking-widest mb-2">
                          ◆ REQUIREMENT ID
                        </div>
                        <div className="font-mono text-xs text-white bg-black/30 px-3 py-2 rounded border border-cyan-500/20 break-all">
                          {result.requirement_id}
                        </div>
                      </div>
                      <div className="glass-card rounded-xl p-4">
                        <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">
                          ◇ GENERATED SERVICES
                        </div>
                        <div className="space-y-2">
                          {result.services?.map((svc, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: 10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.08 }}
                              className="flex items-center gap-2 px-3 py-2 rounded bg-cyan-500/5 border border-cyan-500/20"
                            >
                              <div className="w-2 h-2 bg-cyan-400 rounded-full flex-shrink-0"></div>
                              <span className="text-xs font-mono text-slate-300">
                                {svc}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                      <div className="glass-card rounded-xl p-4">
                        <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">
                          ◉ VERIFICATION
                        </div>
                        {[
                          [
                            "Test Status",
                            result.verification?.test_status,
                            result.verification?.test_status === "PASSED"
                              ? "text-emerald-400"
                              : "text-red-400",
                          ],
                          [
                            "Coverage",
                            `${result.verification?.coverage}%`,
                            "text-emerald-400",
                          ],
                          [
                            "Retries Used",
                            `${result.verification?.retries_used}/2`,
                            "text-slate-300",
                          ],
                          [
                            "Compliance",
                            `${result.compliance?.score}%`,
                            "text-purple-400",
                          ],
                          [
                            "Threshold",
                            `${result.threshold}°C`,
                            "text-amber-400",
                          ],
                        ].map(([key, val, cls]) => (
                          <div
                            key={key}
                            className="flex justify-between items-center py-1.5 border-b border-slate-800/50 last:border-0"
                          >
                            <span className="text-xs font-mono text-slate-400">
                              {key}
                            </span>
                            <span
                              className={`text-xs font-mono font-bold ${cls}`}
                            >
                              {val}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {/* CODE */}
                  {activeTab === "CODE" && (
                    <>
                      <div className="flex gap-1 flex-wrap">
                        {result.generated_services?.map((svc, i) => (
                          <button
                            key={i}
                            onClick={() => setSelectedService(i)}
                            className={`text-xs px-2 py-1 rounded border font-mono transition-all
                              ${selectedService === i ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-400" : "border-slate-700/50 text-slate-500 hover:text-slate-300"}`}
                          >
                            {svc.name.replace("Service", "Svc")}
                          </button>
                        ))}
                      </div>
                      <CodeViewer
                        title={`generated_code/${toSnake(result.generated_services?.[selectedService]?.name || "")}.py`}
                        code={
                          result.generated_services?.[selectedService]?.code
                        }
                        accentColor="cyan"
                      />
                    </>
                  )}

                  {/* TESTS */}
                  {activeTab === "TESTS" && (
                    <>
                      <div className="glass-card rounded-xl p-4">
                        <div className="flex justify-between mb-2">
                          <span className="text-xs font-mono text-slate-400">
                            TEST COVERAGE
                          </span>
                          <span className="text-xs font-mono font-bold text-emerald-400">
                            {result.verification?.coverage}%
                          </span>
                        </div>
                        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-gradient-to-r from-emerald-500 to-green-400 rounded-full"
                            initial={{ width: 0 }}
                            animate={{
                              width: `${result.verification?.coverage}%`,
                            }}
                            transition={{ duration: 0.8 }}
                          />
                        </div>
                        <div className="text-xs font-mono text-emerald-400/70 mt-2">
                          ✓ {result.verification?.passed} passed · 0 failed ·
                          target &gt;90% achieved
                        </div>
                      </div>
                      <div className="flex gap-1 flex-wrap">
                        {result.generated_services?.map((svc, i) => (
                          <button
                            key={i}
                            onClick={() => setSelectedService(i)}
                            className={`text-xs px-2 py-1 rounded border font-mono transition-all
                              ${selectedService === i ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400" : "border-slate-700/50 text-slate-500 hover:text-slate-300"}`}
                          >
                            {svc.name.replace("Service", "Svc")}
                          </button>
                        ))}
                      </div>
                      <CodeViewer
                        title={`tests/test_${toSnake(result.generated_services?.[selectedService]?.name || "")}.py`}
                        code={
                          result.generated_services?.[selectedService]
                            ?.test_code
                        }
                        accentColor="emerald"
                      />
                    </>
                  )}

                  {/* TRACEABILITY */}
                  {activeTab === "TRACEABILITY" && (
                    <>
                      <div className="glass-card rounded-xl p-4">
                        <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">
                          ◈ REQ → SERVICE → TEST
                        </div>
                        <div className="font-mono text-xs leading-loose">
                          <div className="text-cyan-400">
                            ◆ {result.requirement_id}
                          </div>
                          {result.services?.map((s, i) => (
                            <div key={i}>
                              <div className="pl-4 text-purple-400">├─ {s}</div>
                              <div className="pl-8 text-slate-500">
                                │ ├─ generated_code/{toSnake(s)}.py
                              </div>
                              <div className="pl-8 text-emerald-500">
                                │ └─ tests/test_{toSnake(s)}.py
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="glass-card rounded-xl p-4">
                        <div className="text-xs font-display text-cyan-400 tracking-widest mb-3">
                          ◉ ARTIFACT SUMMARY
                        </div>
                        {[
                          [
                            "Services Generated",
                            result.services?.length,
                            "text-purple-400",
                          ],
                          [
                            "Test Files",
                            result.services?.length,
                            "text-emerald-400",
                          ],
                          [
                            "Total Tests",
                            result.verification?.passed,
                            "text-emerald-400",
                          ],
                          [
                            "Coverage",
                            `${result.verification?.coverage}%`,
                            "text-emerald-400",
                          ],
                          [
                            "Safety Level",
                            result.safety_level,
                            ASIL_COLORS[result.safety_level] || "text-cyan-400",
                          ],
                          ["Version", result.version, "text-amber-400"],
                        ].map(([k, v, cls]) => (
                          <div
                            key={k}
                            className="flex justify-between py-1.5 border-b border-slate-800/60 last:border-0"
                          >
                            <span className="text-xs font-mono text-slate-400">
                              {k}
                            </span>
                            <span
                              className={`text-xs font-mono font-bold ${cls}`}
                            >
                              {v}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          ) : (
            <div className="glass-card rounded-xl p-8 flex flex-col items-center justify-center text-center h-64">
              <div className="text-4xl mb-4 opacity-10">◆</div>
              <div className="text-slate-500 text-sm font-mono">
                Enter a requirement and click
              </div>
              <div className="text-slate-500 text-sm font-mono mt-1">
                GENERATE ARTIFACTS to begin
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
