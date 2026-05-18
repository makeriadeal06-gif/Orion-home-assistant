import React, { useState } from 'react';
import { LucideMic, LucideHistory, LucideSettings2, LucideBrain, LucideZap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { OrionCard, OrionPanel, OrionButton, OrionStatusBadge } from '@client/components/OrionUI';
import { ScrollArea } from '@ui/scroll-area';
import { Separator } from '@ui/separator';
import { cn } from '@lib/utils';

export function VoiceView() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("Awaiting command...");

  return (
    <div className="space-y-10 pb-20">
      {/* PRIMARY COGNITIVE VOICE CORE */}
      <OrionCard variant="premium" className="relative min-h-[500px] flex flex-col items-center justify-center p-12 overflow-hidden border-white/10">
        {/* HARMONIC AMBIENCE */}
        <div className="absolute inset-0 pointer-events-none">
          <div className={cn(
            "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] transition-all duration-1000",
            isListening ? "bg-primary/10 scale-125 translate-y-[-10%]" : "bg-primary/5 scale-100"
          )} />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        </div>

        <div className="relative z-10 flex flex-col items-center w-full max-w-4xl text-center space-y-12">
          {/* CORE ORB / MIC INDICATOR */}
          <div className="flex flex-col items-center gap-8">
            <motion.div 
              animate={{ 
                scale: isListening ? [1, 1.1, 1] : 1,
                boxShadow: isListening ? ["0 0 0px 0px rgba(6,182,212,0)", "0 0 40px 10px rgba(6,182,212,0.1)", "0 0 0px 0px rgba(6,182,212,0)"] : "none"
              }}
              transition={{ repeat: Infinity, duration: 2 }}
              className={cn(
                "w-24 h-24 rounded-full flex items-center justify-center transition-all duration-700 border-2",
                isListening ? "border-primary bg-primary/10 text-primary" : "border-white/5 bg-white/5 text-neutral-600"
              )}
            >
              <LucideMic size={32} strokeWidth={1.5} />
            </motion.div>
            
            <div className="space-y-2 relative group">
              <div className="absolute inset-0 -inset-x-20 -inset-y-10 flex items-center justify-center pointer-events-none overflow-visible">
                <div 
                  className="grid gap-3 opacity-20" 
                  style={{ 
                    gridTemplateColumns: `repeat(13, minmax(0, 1fr))`,
                  }}
                >
                  {[...Array(169)].map((_, i) => {
                    const row = Math.floor(i / 13);
                    const col = i % 13;
                    const dist = Math.sqrt(Math.pow(row - 6, 2) + Math.pow(col - 6, 2));
                    return (
                      <motion.div
                        key={i}
                        className="w-1 h-1 rounded-full bg-primary"
                        animate={isListening ? {
                          scale: [1, 1.2, 0.75, 1],
                          opacity: [0.2, 1, 0.2, 0.2]
                        } : {
                          scale: 1,
                          opacity: 0.1
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          delay: dist * 0.15,
                          ease: "easeInOut"
                        }}
                      />
                    );
                  })}
                </div>
              </div>
              <h2 className="text-4xl font-display font-black text-white tracking-widest uppercase italic relative z-10">AURA_COGNITION</h2>
              <OrionStatusBadge status={isListening ? "cognitive" : "operational"} label={isListening ? "listening_active" : "system_ready"} />
            </div>
          </div>

          {/* DYNAMIC WAVEFORM VISUALIZER */}
          <div className="w-full h-32 flex items-center justify-center gap-1.5 px-10">
             {[...Array(48)].map((_, i) => (
               <motion.div 
                 key={i}
                 initial={false}
                 animate={{ 
                   height: isListening ? [8, Math.random() * 90 + 10, 8] : 4,
                   opacity: isListening ? [0.4, 1, 0.4] : 0.1
                 }}
                 transition={{ 
                   repeat: Infinity, 
                   duration: 0.3 + Math.random() * 0.5,
                   ease: "easeInOut"
                 }}
                 className="flex-1 rounded-full bg-primary/60 border border-primary/20"
               />
             ))}
          </div>

          {/* TRANSCRIPT PANEL */}
          <div className="w-full max-w-2xl bg-white/[0.02] backdrop-blur-md rounded-[2rem] p-8 border border-white/10 relative group">
             <div className="absolute -top-3 left-8 px-4 py-1 bg-[#0a0a0a] border border-white/10 rounded-full">
                <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Neural_Stream</span>
             </div>
             <AnimatePresence mode="wait">
               <motion.p 
                 key={transcript}
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 className="text-2xl font-display font-medium text-white tracking-tight italic"
               >
                 "{transcript}"
               </motion.p>
             </AnimatePresence>
          </div>

          {/* CONTROL ACTUATOR */}
          <OrionButton 
            variant={isListening ? "cognitive" : "primary"}
            size="lg"
            onClick={() => {
              setIsListening(!isListening);
              setTranscript(isListening ? "Engine standby." : "Recognizing neural intent...");
            }}
            className="px-16 h-14"
          >
            {isListening ? "Terminate_Stream" : "Engage_Aura"}
          </OrionButton>
        </div>
      </OrionCard>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* INTERACTION LOGS */}
        <OrionPanel title="Interaction_Registry" className="md:col-span-12 lg:col-span-8">
          <ScrollArea className="h-[300px] pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { query: "Calibrate studio lighting", resp: "Adjusting hue and intensity...", time: "2m ago" },
                { query: "Initiate backup sequence", resp: "Core replication started", time: "15m ago" },
                { query: "Display energy telemetry", resp: "Fetching grid data...", time: "1h ago" },
                { query: "Optimize cooling nodes", resp: "Fan speeds adjusted to 60%", time: "3h ago" }
              ].map((h, i) => (
                <div key={i} className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-primary/20 transition-all group">
                  <div className="flex justify-between items-start mb-3">
                    <p className="text-sm font-display font-bold text-white italic truncate pr-4">"{h.query}"</p>
                    <span className="text-[9px] font-mono text-neutral-600 shrink-0">{h.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                     <LucideZap size={10} className="text-primary/40" />
                     <p className="text-[10px] text-primary/70 uppercase tracking-tight font-mono">{h.resp}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </OrionPanel>

        {/* NEURAL PARAMS */}
        <div className="md:col-span-12 lg:col-span-4 space-y-8">
          <OrionPanel title="Cognitive_Weights">
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-mono text-neutral-500 uppercase">
                  <span>Confidence_Floor</span>
                  <span className="text-primary">0.96</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="w-[96%] h-full bg-primary" />
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                <ParamToggle label="Wake_Word_Active" active={true} />
                <ParamToggle label="Adaptive_Learning" active={true} />
                <ParamToggle label="Private_Neural_Stream" active={false} />
              </div>

              <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 flex items-center gap-4">
                <LucideBrain size={20} className="text-primary" />
                <div>
                   <h4 className="text-[10px] font-display font-bold text-white uppercase tracking-widest">Brain_v4.2_Loaded</h4>
                   <p className="text-[9px] font-mono text-neutral-600 uppercase">72ms Inference Latency</p>
                </div>
              </div>
            </div>
          </OrionPanel>
        </div>
      </div>
    </div>
  );
}

function ParamToggle({ label, active }: { label: string, active: boolean }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
       <span className="text-[10px] font-mono font-medium text-neutral-500 uppercase tracking-widest">{label}</span>
       <div className={cn(
         "w-10 h-5 rounded-full flex items-center px-1 transition-all",
         active ? "bg-primary" : "bg-neutral-800"
       )}>
          <div className="w-3 h-3 bg-black rounded-full" />
       </div>
    </div>
  );
}

