import React from 'react';
import { 
  LucideWorkflow, 
  LucidePlus, 
  LucidePlay, 
  LucideShieldAlert, 
  LucideActivity 
} from 'lucide-react';
import { OrionCard, OrionPanel, OrionButton, OrionAutomationNode } from '@client/components/OrionUI';
import { motion } from 'framer-motion';

export function AutomationView() {
  return (
    <div className="space-y-12 pb-20">
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
        <div className="space-y-3">
          <p className="text-[10px] font-mono uppercase tracking-[0.5em] text-neutral-600">Logic_Orchestration</p>
          <h1 className="text-5xl font-display font-black text-white italic tracking-tighter uppercase">Automation_Lab</h1>
        </div>
        
        <OrionButton variant="primary" size="lg" className="h-14 px-12 italic">
          <LucidePlus size={20} className="mr-3" />
          NEW_SEQUENCE
        </OrionButton>
      </div>

      {/* QUICK STATS HUB */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <StatTile label="Total_Active" value="12" sub="NOMINAL" />
         <StatTile label="Avg_Latency" value="124ms" sub="OPTIMIZED" />
         <StatTile label="Daily_Exec" value="2,840" sub="VERIFIED" />
      </div>

      {/* DYNAMIC GRID - AUTOMATIONS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[
          { name: 'Good Morning', trigger: '07:30 Daily', action: 'Lights_80%, Audio_ON', active: true },
          { name: 'Motion Night', trigger: 'Detect_Entry_01', action: 'Hallway_Dim_20%', active: false },
          { name: 'HVAC Save', trigger: 'Temp > 28°C', action: 'AC_ECO_Mode', active: true },
          { name: 'Security Lock', trigger: 'User_Absent', action: 'Verify_Doors_Locked', active: true },
          { name: 'Media Sync', trigger: 'TV_Status_ON', action: 'Blinds_CLOSE_100%', active: true },
          { name: 'Rain Defense', trigger: 'WX_Rain_Detect', action: 'Garage_AUTO_CLOSE', active: false },
        ].map((rule, i) => (
          <OrionAutomationNode 
            key={i}
            title={rule.name}
            trigger={rule.trigger}
            action={rule.action}
            active={rule.active}
          />
        ))}
      </div>

      {/* INTEGRITY STATUS */}
      <OrionCard variant="glass" className="p-8 border-primary/20 bg-primary/[0.02]">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="w-16 h-16 bg-primary/10 flex items-center justify-center rounded-2xl border border-primary/30 text-primary">
            <LucideShieldAlert size={28} />
          </div>
          <div className="flex-1 text-center md:text-left space-y-2">
            <h4 className="text-[10px] font-mono uppercase tracking-[0.4em] text-primary">Global_Sync_Status</h4>
            <p className="text-sm font-display font-medium text-neutral-400 italic">All automation rules are verified and synced with primary MQTT broker and local Zigbee bridge.</p>
          </div>
          <div className="flex items-center gap-4">
             <LucideActivity size={18} className="text-primary animate-pulse" />
             <span className="text-[10px] font-mono text-primary uppercase tracking-[0.2em] whitespace-nowrap">Listening_For_Triggers</span>
          </div>
        </div>
      </OrionCard>
    </div>
  );
}

function StatTile({ label, value, sub }: any) {
  return (
    <OrionCard variant="default" className="p-8 group">
       <p className="text-[10px] font-mono text-neutral-600 uppercase tracking-[0.4em] mb-2">{label}</p>
       <div className="flex items-end gap-3">
          <h4 className="text-4xl font-display font-black text-white italic tracking-tighter leading-none group-hover:text-primary transition-colors">{value}</h4>
          <span className="text-[9px] font-mono text-primary uppercase tracking-widest mb-1.5">{sub}</span>
       </div>
    </OrionCard>
  );
}

