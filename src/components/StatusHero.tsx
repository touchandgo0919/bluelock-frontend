import {
  BatteryCharging,
  Bluetooth,
  Lock,
  Pause,
  Play,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  XCircle,
} from "lucide-react";
import { useI18n } from "../i18n";
import type { StatusSnapshot } from "../types/bluelock";
import {
  estimateDistanceLabel,
  formatLockReason,
  formatMsCountdown,
  getStateMeta,
} from "../utils/format";

interface Props {
  snapshot: StatusSnapshot;
  busy: boolean;
  onCancelGrace: () => void;
  onPause: (minutes: number) => void;
  onResume: () => void;
  onLockNow: () => void;
  onGoPair: () => void;
  onDisableDryRun: () => void;
}

export function StatusHero({
  snapshot,
  busy,
  onCancelGrace,
  onPause,
  onResume,
  onLockNow,
  onGoPair,
  onDisableDryRun,
}: Props) {
  const { lang, t } = useI18n();
  const meta = getStateMeta(snapshot.state, lang);
  const dev = snapshot.activeDevice;
  const gracePct =
    snapshot.graceTotalMs > 0
      ? Math.max(0, Math.min(100, (snapshot.graceRemainingMs / snapshot.graceTotalMs) * 100))
      : 0;

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {snapshot.config.dryRun && (
        <div className="alert-box alert-purple">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShieldAlert size={18} color="#c084fc" />
            <div>
              <div style={{ fontWeight: 600, fontSize: 13.5, color: "#e9d5ff" }}>
                {t("演练模式（Dry-Run）已开启 — 安全测试中", "Dry-Run Mode Enabled — Safe Testing")}
              </div>
              <div className="muted" style={{ fontSize: 12 }}>
                {t(
                  "达到锁屏条件时仅模拟触发并记录审计日志，不会真正锁定操作系统屏幕。",
                  "Lock triggers are logged without locking your actual OS screen."
                )}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="badge mono" style={{ background: "rgba(168,85,247,0.22)", color: "#e9d5ff" }}>
              {t(`已模拟锁屏 ${snapshot.simulatedLockCount} 次`, `${snapshot.simulatedLockCount} simulated`)}
            </span>
            <button
              className="btn btn-danger"
              style={{ padding: "6px 12px", fontSize: 12 }}
              disabled={busy}
              onClick={onDisableDryRun}
            >
              <Lock size={13} />
              {t("关闭演练 · 启用真实锁屏", "Enable Real Screen Lock")}
            </button>
          </div>
        </div>
      )}

      {snapshot.state === "grace_period" && (
        <div className="alert-box alert-red">
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ color: "#fca5a5" }}>
                {t("即将自动锁屏", "Locking Screen Soon")} · {formatLockReason(snapshot.graceReason, lang)}
              </strong>
              <span className="mono" style={{ fontSize: 18, fontWeight: 700, color: "#fecaca" }}>
                {formatMsCountdown(snapshot.graceRemainingMs, lang)}
              </span>
            </div>
            <div className="progress-track" style={{ marginTop: 10 }}>
              <div className="progress-fill" style={{ width: `${gracePct}%`, background: "#ef4444" }} />
            </div>
          </div>
          <button className="btn btn-primary" disabled={busy} onClick={onCancelGrace}>
            <XCircle size={15} />
            {t("立即取消锁屏", "Cancel Lock")}
          </button>
        </div>
      )}

      {snapshot.state === "unlock_cooldown" && (
        <div className="alert-box alert-sky">
          <div>
            <strong style={{ color: "#bae6fd" }}>
              {t(
                `解锁 / 唤醒保护期生效中（剩余 ${formatMsCountdown(snapshot.cooldownRemainingMs, lang)}）`,
                `Unlock / Wake Cooldown Active (${formatMsCountdown(snapshot.cooldownRemainingMs, lang)} left)`
              )}
            </strong>
            <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
              {t(
                "正在等待系统蓝牙自动回连 iPhone，保护期内不会触发锁屏。",
                "Waiting for Bluetooth to reconnect automatically; lock triggers are paused."
              )}
            </div>
          </div>
          <span className="badge" style={{ background: "rgba(56,189,248,0.18)", color: "#7dd3fc" }}>
            {t("防死锁护栏", "Anti-Deadlock")}
          </span>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 22, flexWrap: "wrap" }}>
        <div
          className={`radar-ring ${snapshot.state === "monitoring" ? "pulse" : ""}`}
          style={{ color: meta.color }}
        >
          {dev && dev.connected ? (
            <div style={{ textAlign: "center" }}>
              <div className="mono" style={{ fontSize: 20, fontWeight: 700 }}>
                {dev.smoothedRssi ? dev.smoothedRssi.toFixed(0) : dev.rssi}
              </div>
              <div style={{ fontSize: 10, opacity: 0.85 }}>dBm</div>
            </div>
          ) : (
            <Bluetooth size={28} />
          )}
        </div>

        <div style={{ flex: 1, minWidth: 240 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <span className="badge" style={{ color: meta.color, background: meta.softBg }}>
              <span className="dot" style={{ background: meta.color }} />
              {meta.label}
            </span>
            {dev?.bonded && (
              <span className="badge" style={{ background: "rgba(59,130,246,0.14)", color: "#93c5fd" }}>
                <ShieldCheck size={13} />
                {t(`IRK 已绑定（轮换 ${dev.irkRotations} 次）`, `IRK Bonded (${dev.irkRotations} rot.)`)}
              </span>
            )}
            <span className="badge" style={{ background: "rgba(148,163,184,0.12)", color: "#cbd5e1" }}>
              {t("驱动", "Driver")}: {snapshot.driver} / {snapshot.platform}
            </span>
          </div>

          <h2 style={{ fontSize: 21, marginTop: 10, letterSpacing: "-0.01em" }}>
            {dev ? dev.name : t("尚未绑定受信任的 iPhone", "No Trusted iPhone Paired")}
          </h2>
          <p className="muted" style={{ marginTop: 4, lineHeight: 1.55 }}>
            {meta.headline}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {!dev ? (
            <button className="btn btn-primary" onClick={onGoPair}>
              <Smartphone size={15} />
              {t("绑定我的 iPhone", "Pair My iPhone")}
            </button>
          ) : snapshot.state === "paused" ? (
            <button className="btn btn-success" disabled={busy} onClick={onResume}>
              <Play size={15} />
              {t("立即恢复监控", "Resume Monitoring")}
            </button>
          ) : (
            <>
              <button className="btn" disabled={busy} onClick={() => onPause(30)}>
                <Pause size={15} />
                {t("暂停 30 分钟", "Pause 30m")}
              </button>
              <button className="btn btn-danger" disabled={busy} onClick={onLockNow}>
                <Lock size={15} />
                {snapshot.config.dryRun ? t("演练锁屏", "Test Lock") : t("立即锁屏", "Lock Now")}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid-3">
        <div className="stat-tile">
          <label>{t("信号与估算距离", "Signal & Distance")}</label>
          <div className="val mono" style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span>{dev && dev.connected ? `${dev.smoothedRssi || dev.rssi} dBm` : "--"}</span>
            <span style={{ fontSize: 12, fontWeight: 400, color: "#94a3b8" }}>
              {dev && dev.connected
                ? estimateDistanceLabel(dev.smoothedRssi || dev.rssi, lang)
                : t("未连接", "Offline")}
            </span>
          </div>
        </div>

        <div className="stat-tile">
          <label>{t("触发模式与防死锁策略", "Trigger & Anti-Deadlock")}</label>
          <div className="val" style={{ fontSize: 14.5, lineHeight: 1.5 }}>
            {snapshot.config.lockMode === "rssi_proximity"
              ? t(`近距 RSSI (${snapshot.config.rssiThreshold} dBm)`, `RSSI Proximity (${snapshot.config.rssiThreshold} dBm)`)
              : t("严格断连模式", "Strict Disconnect")}
            <div className="muted" style={{ fontSize: 12, fontWeight: 400 }}>
              {snapshot.config.lockOnlyAfterConnected
                ? t("仅已连上再断开才锁 · 开", "Lock only after connected · ON")
                : t("未连上即锁 · 慎用", "Lock when disconnected · Caution")}
            </div>
          </div>
        </div>

        <div className="stat-tile">
          <label>{t("iPhone 链路与电量", "iPhone Link & Battery")}</label>
          <div className="val" style={{ fontSize: 14.5, display: "flex", alignItems: "center", gap: 8 }}>
            <BatteryCharging size={16} color="#10b981" />
            <span>{dev && dev.batteryLevel >= 0 ? `${dev.batteryLevel}%` : t("待读取", "N/A")}</span>
            <span className="muted mono" style={{ fontSize: 11.5, fontWeight: 400 }}>
              {dev?.address || "—"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
