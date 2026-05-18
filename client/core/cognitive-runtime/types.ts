export enum CognitiveState {
  OBSERVING = 'OBSERVING',
  ANALYZING = 'ANALYZING',
  CONTEXTUALIZING = 'CONTEXTUALIZING',
  PREDICTING = 'PREDICTING',
  SUGGESTING = 'SUGGESTING',
  WAITING_CONFIRMATION = 'WAITING_CONFIRMATION'
}

export interface CognitiveContext {
  dominantRoom?: string;
  activeProfile?: string;
  loadLevel: number; // 0-100
  lastEvent: string;
  isHomeOccupied: boolean;
  timeContext: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT';
}

export interface CognitiveSuggestion {
  id: string;
  type: 'ACTION' | 'SCENE' | 'ROUTINE';
  title: string;
  description: string;
  confidence: number;
  action: {
    type: string;
    deviceId: string;
    payload: any;
  };
  timestamp: number;
}

export interface BehaviorPattern {
  id: string;
  trigger: string;
  observationCount: number;
  probability: number;
}
