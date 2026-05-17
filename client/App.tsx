import React, { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useSystemStore } from '@core/state/stores/useSystemStore';
import { moduleRegistry } from '@core/modules/registry/ModuleRegistry';
import { registerAllModules } from '@core/modules/registry/registerModules';
import { ModuleLoader } from '@core/modules/loader/ModuleLoader';
import { runtimeManager } from '@core/runtime/RuntimeManager';
import { moduleHealthMonitor } from '@core/modules/health/ModuleHealthMonitor';
import { OrionShell } from './OrionShell';

export default function App() {
  const setCurrentView = useSystemStore(state => state.setCurrentView);
  const location = useLocation();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // 1. Initial Registration
    registerAllModules();
    
    // 2. Runtime Bootstrap
    runtimeManager.bootstrap();

    // 3. Initialize Registered Modules
    moduleRegistry.initializeAll().then(() => {
      setIsReady(true);
      moduleHealthMonitor.start();
    });

    return () => {
      runtimeManager.shutdown();
      moduleHealthMonitor.stop();
    };
  }, []);

  // Sync currentView store with URL
  useEffect(() => {
    const activeMod = moduleRegistry.getAllModules().find(m => m.route === location.pathname);
    if (activeMod) {
      setCurrentView(activeMod.id);
    }
  }, [location.pathname, setCurrentView]);

  if (!isReady) {
    return (
      <div className="fixed inset-0 bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          <p className="text-[10px] font-mono text-neutral-500 uppercase tracking-[0.4em] animate-pulse">
            Booting_Orion_OS...
          </p>
        </div>
      </div>
    );
  }

  return (
    <OrionShell>
      <Routes>
        {moduleRegistry.getAllModules().map(mod => (
          <Route 
            key={mod.id} 
            path={mod.route} 
            element={<ModuleLoader component={mod.component} name={mod.name} />} 
          />
        ))}
      </Routes>
    </OrionShell>
  );
}
