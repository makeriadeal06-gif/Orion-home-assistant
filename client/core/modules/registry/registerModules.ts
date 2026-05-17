import { lazy } from 'react';
import { moduleRegistry } from './ModuleRegistry';
import { 
  LucideLayoutDashboard, 
  LucideServer, 
  LucideNetwork, 
  LucideGlobe, 
  LucideTerminal, 
  LucideMic, 
  LucideWorkflow, 
  LucideLayers, 
  LucideSettings 
} from 'lucide-react';

export function registerAllModules() {
  console.log('[MODULE_REGISTRY] Initializing bulk registration...');

  moduleRegistry.register({
    id: 'dashboard',
    name: 'ORION Dashboard',
    version: '2.0.0',
    route: '/',
    icon: LucideLayoutDashboard,
    component: lazy(() => import('../../../../modules/orion-core/views/DashboardView').then(m => ({ default: m.DashboardView })))
  });

  moduleRegistry.register({
    id: 'devices',
    name: 'Device Matrix',
    version: '1.5.0',
    route: '/devices',
    icon: LucideServer,
    component: lazy(() => import('../../../../modules/devices/views/DevicesView').then(m => ({ default: m.DevicesView })))
  });

  moduleRegistry.register({
    id: 'mqtt',
    name: 'MQTT Bridge',
    version: '1.2.0',
    route: '/mqtt',
    icon: LucideNetwork,
    component: lazy(() => import('../../../../modules/mqtt/views/MQTTView').then(m => ({ default: m.MQTTView }))),
    healthcheck: async () => {
      const { mqttManager } = await import('../../runtime/MqttManager');
      return mqttManager.getState() === 'CONNECTED';
    }
  });

  moduleRegistry.register({
    id: 'google-home',
    name: 'Google Home',
    version: '1.0.0',
    route: '/google-home',
    icon: LucideGlobe,
    component: lazy(() => import('../../../../modules/google-home/views/GoogleHomeView').then(m => ({ default: m.GoogleHomeView })))
  });

  moduleRegistry.register({
    id: 'triggercmd',
    name: 'TriggerCMD',
    version: '1.1.0',
    route: '/triggercmd',
    icon: LucideTerminal,
    component: lazy(() => import('../../../../modules/triggercmd/views/TriggerCMDView').then(m => ({ default: m.TriggerCMDView })))
  });

  moduleRegistry.register({
    id: 'voice',
    name: 'Voice System',
    version: '2.0.0',
    route: '/voice',
    icon: LucideMic,
    component: lazy(() => import('../../../../modules/voice/views/VoiceView').then(m => ({ default: m.VoiceView })))
  });

  moduleRegistry.register({
    id: 'automation',
    name: 'Automations',
    version: '1.0.0',
    route: '/automation',
    icon: LucideWorkflow,
    component: lazy(() => import('../../../../modules/automation/views/AutomationView').then(m => ({ default: m.AutomationView })))
  });

  moduleRegistry.register({
    id: 'ecosystem',
    name: 'Ecosystem',
    version: '1.0.0',
    route: '/ecosystem',
    icon: LucideLayers,
    component: lazy(() => import('../../../../modules/ecosystem/views/EcosystemView').then(m => ({ default: m.EcosystemView })))
  });

  moduleRegistry.register({
    id: 'settings',
    name: 'System Config',
    version: '1.0.0',
    route: '/settings',
    icon: LucideSettings,
    component: lazy(() => import('../../../../modules/settings/views/SettingsView').then(m => ({ default: m.SettingsView })))
  });

  console.log(`[MODULE_REGISTRY] ${moduleRegistry.getAllModules().length} modules registered successfully.`);
}
