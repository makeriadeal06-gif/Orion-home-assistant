import React from 'react';

export type ModuleStatus = 'ONLINE' | 'OFFLINE' | 'DEGRADED' | 'DISCONNECTED';

export interface ModuleMetadata {
  id: string;
  name: string;
  description: string;
  route: string;
  icon: string; // Lucide icon name
  component: React.ComponentType;
  status: ModuleStatus;
  priority: number;
}
