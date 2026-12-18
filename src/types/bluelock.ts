export type MachineState =
  | "idle"
  | "scanning"
  | "connecting"
  | "monitoring"
  | "grace_period"
  | "locking"
  | "locked"
  | "unlock_cooldown"
  | "paused"
  | "bluetooth_off"
  | "adapter_offline";

export type LockMode = "disconnect_only" | "rssi_proximity";

export type LockMethod =
  | "auto"
  | "sac_immediate"
  | "pmset_sleep"
  | "hotkey"
  | "lock_workstation";

export type LockReason =
  | ""
  | "ble_disconnected"
  | "heartbeat_timeout"
  | "rssi_below_threshold"
  | "classic_probe_failed"
  | "host_bluetooth_off"
  | "manual_test";

export interface Capabilities {
  bleBonding: boolean;
  connectedRssi: boolean;
  classicFallback: boolean;
  screenLock: boolean;
  unlockDetection: boolean;
  simulatorControls: boolean;
}

export interface Device {
  id: string;
  name: string;
  address: string;
  classicAddress?: string;
  isApple: boolean;
  bonded: boolean;
  connected: boolean;
  rssi: number;
  smoothedRssi: number;
  batteryLevel: number;
  transport: string;
  lastSeen: string;
  pairedAt?: string;
  irkRotations: number;
}

export interface RssiSample {
  timestamp: string;
  raw: number;
  smoothed: number;
}

export interface Config {
  activeDeviceId: string;
  lockMode: LockMode;
  lockMethod: LockMethod;
  classicFallbackEnabled: boolean;
  classicProbeIntervalSec: number;
  gracePeriodSec: number;
  unlockCooldownSec: number;
  rssiThreshold: number;
  rssiHysteresis: number;
  rssiHoldSec: number;
  rssiAlpha: number;
  heartbeatIntervalSec: number;
  heartbeatMissLimit: number;
  lockOnlyAfterConnected: boolean;
  lockOnHostBtOff: boolean;
  sleepDisplayOnLock: boolean;
  dryRun: boolean;
  launchAtLogin: boolean;
  language?: "zh" | "en";
}

export interface EventLog {
  id: string;
  timestamp: string;
  level: "info" | "warn" | "error" | "action";
  type: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface StatusSnapshot {
  state: MachineState;
  driver: string;
  platform: string;
  capabilities: Capabilities;
  bluetoothPowered: boolean;
  screenLocked: boolean;
  hasConnectedSinceUnlock: boolean;
  activeDevice: Device | null;
  pairedDevices: Device[];
  discoveredDevices: Device[];
  graceRemainingMs: number;
  graceTotalMs: number;
  graceReason: LockReason;
  cooldownRemainingMs: number;
  pauseRemainingMs: number;
  pauseIndefinite: boolean;
  rssiLowForMs: number;
  lockCount: number;
  simulatedLockCount: number;
  rssiHistory: RssiSample[];
  config: Config;
  updatedAt: string;
}

export interface SimActionPayload {
  action:
    | "set_rssi"
    | "disconnect"
    | "reconnect"
    | "rotate_mac"
    | "screen_lock"
    | "screen_unlock"
    | "system_sleep"
    | "system_wake"
    | "host_bt_power"
    | "set_battery";
  rssi?: number;
  reason?: string;
  powered?: boolean;
  battery?: number;
}
