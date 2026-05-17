import { 
  LucideLayoutDashboard, 
  LucideServer, 
  LucideNetwork, 
  LucideGlobe, 
  LucideSettings, 
  LucideMic, 
  LucideTerminal, 
  LucideWorkflow, 
  LucideLayers 
} from 'lucide-react';
import { ModuleMetadata } from './types';
import { DashboardView } from '@modules/orion-core/views/DashboardView';
import { DevicesView } from '@modules/devices/views/DevicesView';
import { MQTTView } from '@modules/mqtt/views/MQTTView';
import { GoogleHomeView } from '@modules/google-home/views/GoogleHomeView';
import { TriggerCMDView } from '@modules/triggercmd/views/TriggerCMDView';
import { VoiceView } from '@modules/voice/views/VoiceView';
import { AutomationView } from '@modules/automation/views/AutomationView';
import { EcosystemView } from '@modules/ecosystem/views/EcosystemView';
import { SettingsView } from '@modules/settings/views/SettingsView';

export const ORION_MODULES: ModuleMetadata[] = [
  {
    id: 'dashboard',
    name: 'ORION Dashboard',
    description: 'Central system intelligence & health overview',
    route: '/',
    icon: 'LayoutDashboard',
    component: DashboardView,
    status: 'ONLINE',
    priority: 0
  },
  {
    id: 'devices',
    name: 'Device Matrix',
    description: 'Networked nodes management & control',
    route: '/devices',
    icon: 'Server',
    component: DevicesView,
    status: 'ONLINE',
    priority: 1
  },
  {
    id: 'mqtt',
    name: 'MQTT Bridge',
    description: 'Real-time protocol monitor & broker link',
    route: '/mqtt',
    icon: 'Network',
    component: MQTTView,
    status: 'ONLINE',
    priority: 2
  },
  {
    id: 'google-home',
    name: 'Google Home',
    description: 'Cloud synchronization & Home Graph link',
    route: '/google-home',
    icon: 'Globe',
    component: GoogleHomeView,
    status: 'OFFLINE',
    priority: 3
  },
  {
    id: 'triggercmd',
    name: 'TriggerCMD',
    description: 'Remote command execution engine',
    route: '/triggercmd',
    icon: 'Terminal',
    component: TriggerCMDView,
    status: 'DISCONNECTED',
    priority: 4
  },
  {
    id: 'voice',
    name: 'Voice System',
    description: 'Natural language processing & voice engine',
    route: '/voice',
    icon: 'Mic',
    component: VoiceView,
    status: 'ONLINE',
    priority: 5
  },
  {
    id: 'automation',
    name: 'Automations',
    description: 'Rules, scenes and trigger-action logic',
    route: '/automation',
    icon: 'Workflow',
    component: AutomationView,
    status: 'ONLINE',
    priority: 6
  },
  {
    id: 'ecosystem',
    name: 'Ecosystem',
    description: 'Cross-platform integration overview',
    route: '/ecosystem',
    icon: 'Layers',
    component: EcosystemView,
    status: 'ONLINE',
    priority: 7
  },
  {
    id: 'settings',
    name: 'System Config',
    description: 'Core parameters & security hardening',
    route: '/settings',
    icon: 'Settings',
    component: SettingsView,
    status: 'ONLINE',
    priority: 8
  }
];
