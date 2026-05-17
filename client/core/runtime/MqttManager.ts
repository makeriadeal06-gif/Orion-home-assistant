import mqtt, { MqttClient } from 'mqtt';
import { stateSync } from '@core/state/synchronization/StateSync';

export enum MqttState {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  DEGRADED = 'DEGRADED',
  RECONNECTING = 'RECONNECTING',
  FAILED = 'FAILED'
}

class MqttManager {
  private static instance: MqttManager;
  private client: MqttClient | null = null;
  private state: MqttState = MqttState.IDLE;
  private reconnectCount = 0;
  private maxRetries = 10; // Agressivo para teste, mas user quer estabilidade
  private isShuttingDown = false;
  private reconnectTimer: any = null;
  private mqttMode: 'REALTIME' | 'VIRTUAL' = 'REALTIME';
  private circuitBreakerOpen = false;

  private constructor() {}

  public static getInstance(): MqttManager {
    if (!MqttManager.instance) {
      MqttManager.instance = new MqttManager();
    }
    return MqttManager.instance;
  }

  public connect(force = false) {
    if (this.isShuttingDown) return;
    
    if (force) {
      console.log('[MQTT] Forced connection. Resetting circuit breaker.');
      this.circuitBreakerOpen = false;
      this.reconnectCount = 0;
      this.mqttMode = 'REALTIME';
    }

    if (this.client?.connected || this.state === MqttState.CONNECTING) return;
    
    if (this.circuitBreakerOpen) {
      console.warn('[MQTT] Circuit breaker is OPEN. Operating in VIRTUAL_MODE.');
      this.mqttMode = 'VIRTUAL';
      this.syncHealth();
      return;
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.state !== MqttState.RECONNECTING) {
      this.reconnectCount = 0;
    }

    const brokerUrl = import.meta.env.VITE_MQTT_URL || 'wss://broker.emqx.io:8084/mqtt';
    
    console.log(`[MQTT] Attempt #${this.reconnectCount + 1} to ${brokerUrl}`);
    this.setState(MqttState.CONNECTING);
    this.syncHealth();

    try {
      this.client = mqtt.connect(brokerUrl, {
        clientId: `orion_core_${Math.random().toString(16).slice(2, 8)}`,
        clean: true,
        connectTimeout: 15000,
        keepalive: 60,
        reconnectPeriod: 0, // Manual control
        protocolVersion: 5,
        rejectUnauthorized: false,
        path: '/mqtt'
      });

      this.setupListeners(brokerUrl);
    } catch (error) {
      console.error('[MQTT] Connection failed to initialize:', error);
      this.setState(MqttState.FAILED);
      this.handleReconnect();
    }
  }

  private setupListeners(brokerUrl: string) {
    if (!this.client) return;

    this.client.on('connect', () => {
      console.log('[MQTT] Link established. Circuit breaker CLOSED.');
      this.setState(MqttState.CONNECTED);
      this.reconnectCount = 0;
      this.mqttMode = 'REALTIME';
      this.circuitBreakerOpen = false;
      
      stateSync.updateMqttHealth({ 
        connected: true,
        broker: new URL(brokerUrl).hostname,
        mqttMode: 'REALTIME',
        mqttRecoveryState: 'STABLE',
        reconnectAttempts: 0,
        circuitBreakerState: 'CLOSED',
        lastSuccessfulHandshake: Date.now()
      });

      this.client?.subscribe(['orion/telemetry/#', 'orion/status/#']);
    });

    this.client.on('close', () => {
      if (this.isShuttingDown) return;
      console.log('[MQTT] Connection closed');
      
      if (this.state === MqttState.CONNECTED) {
        this.setState(MqttState.IDLE);
      }
      
      this.handleReconnect();
    });

    this.client.on('error', (err) => {
      console.error(`[MQTT] Protocol error: ${err.message}`);
      this.setState(MqttState.DEGRADED);
      this.syncHealth();
    });

    this.client.on('offline', () => {
      console.warn('[MQTT] Client went offline');
      this.setState(MqttState.DEGRADED);
      this.syncHealth();
    });

    this.client.on('message', (topic, payload) => {
      stateSync.trackEvent();
    });
  }

  private handleReconnect() {
    if (this.isShuttingDown || this.reconnectTimer || this.circuitBreakerOpen) return;
    
    if (this.reconnectCount >= this.maxRetries) {
      this.circuitBreakerOpen = true;
      this.mqttMode = 'VIRTUAL';
      this.setState(MqttState.FAILED);
      console.error('[MQTT] Max reconnect retries exceeded');
      console.warn('[MQTT] Circuit breaker OPEN');
      console.info('[MQTT] Switching to VIRTUAL_MODE');
      this.syncHealth();
      return;
    }

    this.reconnectCount++;
    this.setState(MqttState.RECONNECTING);
    console.log('[MQTT] Entering RECOVERING mode');
    this.syncHealth();

    const delay = Math.min(2000 * Math.pow(1.5, this.reconnectCount), 30000);
    
    console.log(`[MQTT] Retrying in ${Math.round(delay/1000)}s... (Attempt ${this.reconnectCount}/${this.maxRetries})`);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private syncHealth() {
    stateSync.updateMqttHealth({
      connected: this.state === MqttState.CONNECTED,
      mqttMode: this.mqttMode,
      mqttRecoveryState: this.state as any,
      reconnectAttempts: this.reconnectCount,
      circuitBreakerState: this.circuitBreakerOpen ? 'OPEN' : 'CLOSED'
    });
  }

  private setState(state: MqttState) {
    this.state = state;
  }

  public publish(topic: string, message: any) {
    if (this.state !== MqttState.CONNECTED || !this.client) return;
    const msg = typeof message === 'string' ? message : JSON.stringify(message);
    this.client.publish(topic, msg, { qos: 1 });
  }

  public disconnect() {
    this.isShuttingDown = true;
    if (this.client) {
      this.client.end();
      this.client = null;
      this.setState(MqttState.IDLE);
    }
  }

  public getState() {
    return this.state;
  }
}

export const mqttManager = MqttManager.getInstance();
