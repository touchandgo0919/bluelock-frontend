import { Globe, Lock, Pause, Play, Settings, Smartphone, XCircle } from "lucide-react";
import { useI18n } from "../i18n";
import type { StatusSnapshot } from "../types/bluelock";
import {
  estimateDistanceLabel,
  formatMsCountdown,
  getStateMeta,
} from "../utils/format";

interface Props {
  snapshot: StatusSnapshot;
  busy: boolean;
  onPause: (minutes: number) => void;
  onResume: () => void;
  onCancelGrace: () => void;
  onLockNow: () => void;
  onSelectDevice: (id: string) => void;
  onOpenSettings: () => void;
  onToggleLanguage: () => void;
}

export function TrayPopover({
  snapshot,
  busy,
  onPause,
  onResume,
  onCancelGrace,
  onLockNow,
  onSelectDevice,
  onOpenSettings,
  onToggleLanguage,
}: Props) {
  const { lang, t } = useI18n();
  const meta = getStateMeta(snapshot.state, lang);
  const dev = snapshot.activeDevice;
  const samples = snapshot.rssiHistory.slice(-30);
  const threshold = snapshot.config.rssiThreshold;
  const rssiModeActive = snapshot.config.lockMode === "rssi_proximity";

  const yFor = (dbm: number) => {
    const clamped = Math.max(-100, Math.min(-35, dbm));
    return 66 - ((clamped + 100) / 65) * 58;
  };
  const points = samples
    .map((s, i) => `${(i / Math.max(1, samples.length - 1)) * 284},${yFor(s.smoothed).toFixed(1)}`)
    .join(" ");

  return (
    <div className="tray-frame">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <img
            src={`${import.meta.env.BASE_URL}logo.svg`}
            alt="BlueLock"
            width={22}
            height={22}
            style={{ borderRadius: 6, display: "block" }}
          />
          <strong style={{ fontSize: 14.5 }}>BlueLock</strong>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span className="badge" style={{ color: meta.color, background: meta.softBg }}>
            <span className="dot" style={{ background: meta.color }} />
            {meta.label}
          </span>
          <button
            className="btn"
            style={{ padding: "4px 7px", fontSize: 11 }}
            onClick={onToggleLanguage}
          >
            <Globe size={11} />
            {lang === "zh" ? "EN" : "中"}
          </button>
        </div>
      </div>

      <div
        style={{
          marginTop: 14,
          padding: 14,
          borderRadius: 12,
          background: "#182235",
          border: "1px solid rgba(148,163,184,0.18)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
              <Smartphone size={14} color="#60a5fa" />
              {dev ? dev.name : t("未绑定设备", "No Device Paired")}
            </div>
            <div className="muted" style={{ fontSize: 11.5, marginTop: 3 }}>
              {dev
                ? `${dev.bonded ? t("BLE · IRK 已绑定", "BLE · IRK Bonded") : t("BLE 未绑定", "BLE Unbonded")}${
                    dev.batteryLevel >= 0 ? ` · ${dev.batteryLevel}%` : ""
                  }`
                : t("前往向导绑定 iPhone", "Open Pairing Wizard")}
            </div>
          </div>
          <div className="mono" style={{ textAlign: "right" }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>
              {dev && dev.connected ? `${(dev.smoothedRssi || dev.rssi).toFixed(0)} dBm` : "--"}
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>
              {dev && dev.connected
                ? estimateDistanceLabel(dev.smoothedRssi || dev.rssi, lang)
                : t("离线", "Offline")}
            </div>
          </div>
        </div>
      </div>

      {/* Mini live RSSI sparkline matching native macOS SwiftUI Popover */}
      <div
        style={{
          marginTop: 10,
          padding: "10px 12px",
          borderRadius: 12,
          background: "rgba(11,15,23,0.65)",
          border: "1px solid rgba(148,163,184,0.14)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>
          <span>{t("实时信号波形", "Live RSSI Graph")}</span>
          <span className="mono">
            {rssiModeActive ? `≤ ${threshold} dBm` : t("严格断连", "Disconnect")}
          </span>
        </div>
        <svg viewBox="0 0 284 72" style={{ width: "100%", height: 72, display: "block" }}>
          <line
            x1="0"
            y1={yFor(threshold)}
            x2="284"
            y2={yFor(threshold)}
            stroke={rssiModeActive ? "rgba(239,68,68,0.75)" : "rgba(148,163,184,0.3)"}
            strokeDasharray="4 3"
            strokeWidth="1.1"
          />
          {samples.length > 1 ? (
            <polyline fill="none" stroke="#3b82f6" strokeWidth="2.1" points={points} />
          ) : (
            <text x="142" y="40" textAnchor="middle" fill="#64748b" fontSize="11">
              {t("等待信号...", "Waiting for signal...")}
            </text>
          )}
        </svg>
      </div>

      {snapshot.state === "grace_period" && (
        <div
          style={{
            marginTop: 12,
            padding: 12,
            borderRadius: 12,
            background: "rgba(239,68,68,0.16)",
            border: "1px solid rgba(239,68,68,0.45)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12.5, fontWeight: 600, color: "#fca5a5" }}>
              {t("即将自动锁屏", "Locking Screen Soon")}
            </span>
            <span className="mono" style={{ fontSize: 13, fontWeight: 700, color: "#fecaca" }}>
              {formatMsCountdown(snapshot.graceRemainingMs, lang)}
            </span>
          </div>
          <button
            className="btn btn-primary"
            style={{ width: "100%" }}
            disabled={busy}
            onClick={onCancelGrace}
          >
            <XCircle size={14} />
            {t("取消本次锁屏", "Cancel Screen Lock")}
          </button>
        </div>
      )}

      {snapshot.state === "paused" && (
        <div
          style={{
            marginTop: 12,
            padding: 10,
            borderRadius: 10,
            background: "rgba(245,158,11,0.12)",
            border: "1px solid rgba(245,158,11,0.35)",
            fontSize: 12,
            color: "#fcd34d",
          }}
        >
          {snapshot.pauseIndefinite
            ? t("已无限期暂停监控", "Paused indefinitely")
            : t(
                `暂停剩余：${formatMsCountdown(snapshot.pauseRemainingMs, lang)}`,
                `Paused: ${formatMsCountdown(snapshot.pauseRemainingMs, lang)} left`
              )}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 14 }}>
        {snapshot.state === "paused" ? (
          <button
            className="btn btn-success"
            style={{ gridColumn: "1 / -1" }}
            disabled={busy}
            onClick={onResume}
          >
            <Play size={14} />
            {t("立即恢复监控", "Resume Monitoring")}
          </button>
        ) : (
          <>
            <button className="btn" disabled={busy} onClick={() => onPause(30)}>
              <Pause size={14} />
              {t("暂停 30 分钟", "Pause 30m")}
            </button>
            <button className="btn" disabled={busy} onClick={() => onPause(120)}>
              <Pause size={14} />
              {t("暂停 2 小时", "Pause 2h")}
            </button>
          </>
        )}
        <button className="btn btn-danger" disabled={busy} onClick={onLockNow}>
          <Lock size={14} />
          {snapshot.config.dryRun ? t("演练锁屏", "Test Lock") : t("立即锁屏", "Lock Now")}
        </button>
        <button className="btn" onClick={onOpenSettings}>
          <Settings size={14} />
          {t("打开设置", "Settings")}
        </button>
      </div>

      {snapshot.pairedDevices.length > 0 && (
        <div
          style={{
            marginTop: 14,
            paddingTop: 12,
            borderTop: "1px solid rgba(148,163,184,0.14)",
          }}
        >
          <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 8 }}>
            {t("已绑定受信任设备", "Trusted Paired Devices")}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {snapshot.pairedDevices.map((d) => {
              const isActive = dev?.id === d.id;
              return (
                <button
                  key={d.id}
                  className="btn"
                  style={{
                    justifyContent: "space-between",
                    padding: "8px 10px",
                    borderColor: isActive ? "rgba(59,130,246,0.6)" : undefined,
                  }}
                  onClick={() => !isActive && onSelectDevice(d.id)}
                >
                  <span style={{ fontSize: 12.5 }}>{d.name}</span>
                  <span style={{ fontSize: 11, color: isActive ? "#60a5fa" : "#64748b" }}>
                    {isActive ? t("当前监控", "Active") : t("切换", "Switch")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
