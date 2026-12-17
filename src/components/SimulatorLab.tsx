import { useState } from "react";
import {
  BluetoothOff,
  FlaskConical,
  KeyRound,
  Moon,
  RefreshCw,
  Sun,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useI18n } from "../i18n";
import type { SimActionPayload, StatusSnapshot } from "../types/bluelock";

interface Props {
  snapshot: StatusSnapshot;
  busy: boolean;
  onSimAction: (payload: SimActionPayload) => Promise<void>;
}

export function SimulatorLab({ snapshot, busy, onSimAction }: Props) {
  const { t } = useI18n();
  const [rssiDraft, setRssiDraft] = useState(snapshot.activeDevice?.rssi || -58);

  if (!snapshot.capabilities.simulatorControls) {
    return (
      <div className="card">
        <div className="card-title">
          <FlaskConical size={16} color="#a855f7" />
          {t("蓝牙仿真实验室（当前为真机驱动模式）", "Simulator Lab (Running Live Hardware Driver)")}
        </div>
        <p className="muted" style={{ marginTop: 8 }}>
          {t(
            `当前后端运行在 ${snapshot.driver} 真机驱动下。如需交互式仿真测试，可使用 --driver=sim --dry-run 启动后端。`,
            `Currently running live ${snapshot.driver} hardware driver. Launch lockd with --driver=sim --dry-run to use interactive simulation controls.`
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="card-header" style={{ marginBottom: 0 }}>
        <div className="card-title">
          <FlaskConical size={16} color="#a855f7" />
          {t("蓝牙仿真实验室（Simulator Lab）", "Bluetooth Simulator Lab")}
        </div>
        <span className="badge" style={{ background: "rgba(168,85,247,0.18)", color: "#e9d5ff" }}>
          {t("实时注入硬件与系统事件", "Live Hardware Event Injection")}
        </span>
      </div>

      <p className="muted">
        {t(
          "无需真机即可 100% 复现 iPhone 15 分钟随机 MAC 轮换、走远 RSSI 衰减、瞬间断连、忘带手机手动解锁防死锁以及本机蓝牙开关场景。",
          "Reproduce iPhone 15-minute RPA MAC rotation, RSSI attenuation, instant disconnects, unlock cooldown anti-deadlock, and host Bluetooth toggles without hardware."
        )}
      </p>

      <div
        style={{
          padding: 14,
          borderRadius: 12,
          background: "rgba(11,15,23,0.6)",
          border: "1px solid rgba(148,163,184,0.16)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>
            {t("虚拟 iPhone 信号强度（距离模拟）", "Virtual iPhone RSSI (Distance)")}
          </span>
          <span className="mono" style={{ fontSize: 15, fontWeight: 700, color: "#93c5fd" }}>
            {rssiDraft} dBm
          </span>
        </div>
        <input
          type="range"
          min={-95}
          max={-40}
          value={rssiDraft}
          style={{ width: "100%", marginTop: 10, accentColor: "#3b82f6" }}
          onChange={(e) => {
            const val = Number(e.target.value);
            setRssiDraft(val);
            void onSimAction({ action: "set_rssi", rssi: val });
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#64748b", marginTop: 4 }}>
          <span>{t("-95 dBm（隔壁房间）", "-95 dBm (Next room)")}</span>
          <span>{t("阈值", "Threshold")}: {snapshot.config.rssiThreshold} dBm</span>
          <span>{t("-40 dBm（紧贴电脑）", "-40 dBm (Right next to PC)")}</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 10 }}>
        <button className="btn btn-danger" disabled={busy} onClick={() => onSimAction({ action: "disconnect", reason: "link_supervision_timeout" })}>
          <WifiOff size={14} />
          {t("模拟 iPhone 断连离身", "Simulate Disconnect")}
        </button>

        <button className="btn btn-success" disabled={busy} onClick={() => onSimAction({ action: "reconnect" })}>
          <Wifi size={14} />
          {t("模拟 iPhone 自动回连", "Simulate Reconnect")}
        </button>

        <button className="btn btn-primary" disabled={busy} onClick={() => onSimAction({ action: "rotate_mac" })}>
          <RefreshCw size={14} />
          {t("模拟 15 分钟 MAC 轮换", "Simulate 15m MAC Rotation")}
        </button>

        <button className="btn" disabled={busy} onClick={() => onSimAction({ action: "screen_lock" })}>
          <Moon size={14} />
          {t("模拟系统已锁屏", "Simulate Screen Lock")}
        </button>

        <button className="btn" disabled={busy} onClick={() => onSimAction({ action: "screen_unlock" })}>
          <KeyRound size={14} />
          {t("模拟手动输密码解锁", "Simulate Manual Unlock")}
        </button>

        <button className="btn" disabled={busy} onClick={() => onSimAction({ action: "system_wake" })}>
          <Sun size={14} />
          {t("模拟电脑开盖唤醒", "Simulate System Wake")}
        </button>

        <button
          className="btn"
          disabled={busy}
          onClick={() => onSimAction({ action: "host_bt_power", powered: !snapshot.bluetoothPowered })}
        >
          <BluetoothOff size={14} />
          {snapshot.bluetoothPowered ? t("模拟关闭电脑蓝牙", "Turn Host BT Off") : t("模拟重新打开蓝牙", "Turn Host BT On")}
        </button>
      </div>
    </div>
  );
}
