import React from 'react';
import { 
  LucideLightbulb, 
  LucideThermometer, 
  LucideShield, 
  LucideTv, 
  LucidePlus, 
  LucideSearch
} from 'lucide-react';
import { Input } from '@ui/input';
import { Tabs, TabsList, TabsTrigger } from '@ui/tabs';
import { OrionDeviceTile, OrionButton } from '@client/components/OrionUI';

const devices = [
  { id: 'LIV_01', name: 'Living Room Light', type: 'LIGHT', room: 'LIVING', status: 'ON', value: '80%', battery: '94%' },
  { id: 'KIT_01', name: 'Kitchen Pendant', type: 'LIGHT', room: 'KITCHEN', status: 'OFF', value: '0%', battery: '82%' },
  { id: 'THR_01', name: 'Main Thermostat', type: 'CLIMATE', room: 'HALLWAY', status: 'AUTO', value: '22.5°C', battery: 'AC' },
  { id: 'SEC_01', name: 'Front Door Lock', type: 'SECURITY', room: 'ENTRY', status: 'LOCKED', value: 'SECURED', battery: '100%' },
  { id: 'ENT_01', name: 'Media Center', type: 'MEDIA', room: 'LIVING', status: 'IDLE', value: 'OFFLINE', battery: 'AC' },
  { id: 'AIR_01', name: 'Air Purifier', type: 'CLIMATE', room: 'BEDROOM', status: 'ON', value: 'AQI: 12', battery: 'AC' },
];

export function DevicesView() {
  return (
    <div className="space-y-12 pb-20">
      {/* HEADER HUD */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 px-4 lg:px-0">
        <div className="space-y-3">
          <p className="text-[10px] font-mono uppercase tracking-[0.5em] text-neutral-600">Infrastructure_Registry</p>
          <h1 className="text-3xl lg:text-5xl font-display font-black text-white italic tracking-tighter uppercase leading-tight">Device_Matrix</h1>
        </div>
        
        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-80 h-10 group">
             <LucideSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600 group-focus-within:text-primary transition-colors" size={14} />
             <Input 
               placeholder="IDENTIFY_NODE_ID..."
               className="h-full bg-white/[0.03] border-white/5 rounded-lg pl-10 focus-visible:ring-primary/20 text-[10px] font-mono uppercase tracking-widest"
             />
          </div>
          <OrionButton variant="primary" size="icon" className="rounded-xl h-10 w-10">
            <LucidePlus size={20} />
          </OrionButton>
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full px-2 lg:px-0">
        <div className="flex flex-col xl:flex-row justify-between items-center mb-10 border-b border-white/5 pb-6 gap-6">
          <TabsList className="bg-white/[0.02] border border-white/5 p-1 h-12 sm:h-10 rounded-xl overflow-x-auto overflow-y-hidden max-w-full no-scrollbar">
            <TabsTrigger value="all" className="rounded-lg px-4 sm:px-8 font-display text-[10px] uppercase tracking-widest data-[state=active]:bg-primary data-[state=active]:text-black">All_Nodes</TabsTrigger>
            <TabsTrigger value="living" className="rounded-lg px-4 sm:px-8 font-display text-[10px] uppercase tracking-widest">Living</TabsTrigger>
            <TabsTrigger value="kitchen" className="rounded-lg px-4 sm:px-8 font-display text-[10px] uppercase tracking-widest">Kitchen</TabsTrigger>
            <TabsTrigger value="bedroom" className="rounded-lg px-4 sm:px-8 font-display text-[10px] uppercase tracking-widest">Bedroom</TabsTrigger>
          </TabsList>
          
          <div className="hidden md:flex items-center gap-6 text-[9px] font-mono uppercase text-neutral-600 tracking-widest">
            <span>Total: {devices.length}</span>
            <span>Online: {devices.filter(d => ['ON', 'LOCKED', 'AUTO'].includes(d.status)).length}</span>
            <span>Mesh: Optimizing</span>
          </div>
        </div>

        {/* MATRIX GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {devices.map((device) => (
            <OrionDeviceTile 
              key={device.id}
              name={device.name}
              type={`${device.id} // ${device.room}_DOMAIN`}
              status={device.status}
              value={device.value}
              icon={
                device.type === 'LIGHT' ? LucideLightbulb :
                device.type === 'CLIMATE' ? LucideThermometer :
                device.type === 'SECURITY' ? LucideShield : LucideTv
              }
            />
          ))}
        </div>
      </Tabs>
    </div>
  );
}

