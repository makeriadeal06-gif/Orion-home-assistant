import React from 'react';
import { LucideTerminal, LucidePlay, LucideCommand, LucidePlus } from 'lucide-react';
import { OrionCard, OrionPanel, OrionButton, OrionStatusBadge } from '@client/components/OrionUI';
import { motion } from 'framer-motion';

export function TriggerCMDView() {
  return (
    <div className="space-y-12 pb-20">
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 px-2">
        <div className="space-y-3">
          <p className="text-[10px] font-mono uppercase tracking-[0.5em] text-neutral-600">Remote_Sequence_Engine</p>
          <h1 className="text-5xl font-display font-black text-white italic tracking-tighter uppercase">Trigger_Bridge</h1>
        </div>
        
        <OrionButton variant="primary" size="lg" className="h-14 px-12 italic">
          <LucidePlus size={20} className="mr-3" />
          NEW_HANDLERS
        </OrionButton>
      </div>

      <OrionCard variant="default" className="p-12 border-white/10">
        <div className="flex items-center gap-8 mb-12">
          <div className="p-5 bg-orange-500/10 text-orange-500 rounded-[1.5rem] border border-orange-500/20 shadow-[0_0_40px_rgba(249,115,22,0.1)]">
            <LucideTerminal size={36} strokeWidth={1.5} />
          </div>
          <div className="space-y-1">
            <h2 className="text-4xl font-display font-black text-white italic tracking-tighter uppercase">CMD_INFRASTRUCTURE</h2>
            <OrionStatusBadge status="recovery" label="waiting_for_agent" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {[
             { name: 'PC Sleep', cmd: 'powercfg /h off', server: 'OFFICE-DESKTOP' },
             { name: 'Open Spotify', cmd: 'start spotify', server: 'OFFICE-DESKTOP' },
             { name: 'Backup Server', cmd: 'bash backup.sh', server: 'LINUX-CORE' },
             { name: 'Restart Hub', cmd: 'sudo systemctl restart orion', server: 'RASPBERRY-PI-4' },
             { name: 'Toggle Displays', cmd: 'display-cli --toggle', server: 'OFFICE-DESKTOP' },
             { name: 'Clear Logs', cmd: 'rm -rf ./logs/*.log', server: 'GEN-CORE' },
           ].map((cmd, i) => (
             <div key={i} className="bg-white/[0.02] border border-white/5 hover:border-orange-500/30 p-6 rounded-[2rem] transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none">
                  <LucideCommand size={100} />
                </div>
                
                <div className="flex justify-between items-center mb-6">
                   <div className="p-3 bg-white/5 rounded-xl text-neutral-600 group-hover:text-orange-500 group-hover:bg-orange-500/10 transition-all">
                    <LucideCommand size={20} strokeWidth={1.5} />
                   </div>
                   <span className="text-[10px] font-mono text-neutral-600 uppercase tracking-widest leading-none shrink-0">{cmd.server}</span>
                </div>
                
                <div className="space-y-1 mb-8">
                  <h3 className="text-xl font-display font-black text-white uppercase italic tracking-tighter truncate group-hover:text-orange-500 transition-colors">{cmd.name}</h3>
                  <p className="text-[10px] font-mono text-neutral-600 truncate uppercase tracking-widest">{cmd.cmd}</p>
                </div>
                
                <OrionButton 
                  variant="default"
                  className="w-full flex items-center justify-center gap-3 bg-orange-500/10 border-orange-500/20 text-orange-500 py-4 rounded-xl font-display font-bold uppercase italic tracking-widest hover:bg-orange-500 hover:text-black transition-all"
                >
                   <LucidePlay size={16} />
                   RUN_ON_REMOTE
                </OrionButton>
             </div>
           ))}
        </div>
      </OrionCard>
    </div>
  );
}

