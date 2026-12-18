import { useEffect, useMemo, useState } from "react";
import { Crosshair, RotateCcw, Save, Sliders } from "lucide-react";
import { useI18n } from "../i18n";
import type { Config, LockMethod, LockMode } from "../types/bluelock";

interface Props {
  config: Config;
  platform: string;
  connectedRssiSupported: boolean;
  currentRssi: number | null;
  busy: boolean;
  onSave: (cfg: Config) => Promise<void>;
}

interface NumericDrafts {
  rssiThreshold: string;
  rssiHoldSec: string;
  gracePeriodSec: string;
  unlockCooldownSec: string;
}

function toNumericDrafts(cfg: Config): NumericDrafts {
  return {
    rssiThreshold: String(cfg.rssiThreshold),
    rssiHoldSec: String(cfg.rssiHoldSec),
    gracePeriodSec: String(cfg.gracePeriodSec),
    unlockCooldownSec: String(cfg.unlockCooldownSec),
  };
}

export function SettingsPanel({
  config,
  platform,
  connectedRssiSupported,
  currentRssi,
  busy,
  onSave,
}: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<Config>(config);
  const [nums, setNums] = useState<NumericDrafts>(() => toNumericDrafts(config));
  const [isDirty, setIsDirty] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const serverConfigKey = useMemo(() => JSON.stringify(config), [config]);

  useEffect(() => {
    if (!isDirty) {
      setDraft(config);
      setNums(toNumericDrafts(config));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverConfigKey, isDirty]);

  const patchDraft = (partial: Partial<Config>) => {
    setDraft((prev) => ({ ...prev, ...partial }));
    setIsDirty(true);
    setValidationError(null);
  };

  const patchNum = (field: keyof NumericDrafts, raw: string) => {
    setNums((prev) => ({ ...prev, [field]: raw }));
    setIsDirty(true);
    setValidationError(null);
  };

  const handleReset = () => {
    setDraft(config);
    setNums(toNumericDrafts(config));
    setIsDirty(false);
    setValidationError(null);
  };

  const handleCalibrateDesk = () => {
    if (currentRssi === null) return;
    const recommended = Math.max(-96, Math.min(-55, Math.round(currentRssi) - 10));
    setDraft((prev) => ({
      ...prev,
      lockMode: "rssi_proximity",
      rssiThreshold: recommended,
    }));
    setNums((prev) => ({ ...prev, rssiThreshold: String(recommended) }));
    setIsDirty(true);
    setValidationError(null);
  };

  const handleSave = async () => {
    const parsedThreshold = Number.parseInt(nums.rssiThreshold, 10);
    const parsedHold = Number.parseInt(nums.rssiHoldSec, 10);
    const parsedGrace = Number.parseInt(nums.gracePeriodSec, 10);
    const parsedCooldown = Number.parseInt(nums.unlockCooldownSec, 10);

    if (Number.isNaN(parsedThreshold) || parsedThreshold < -100 || parsedThreshold > -40) {
      setValidationError(
        t("RSSI 锁屏阈值必须是 -100 到 -40 之间的整数（单位 dBm）", "RSSI threshold must be an integer between -100 and -40 dBm")
      );
      return;
    }
    if (Number.isNaN(parsedHold) || parsedHold < 1 || parsedHold > 30) {
      setValidationError(t("低信号持续秒数必须是 1 到 30 之间的整数", "Hold seconds must be between 1 and 30"));
      return;
    }
    if (Number.isNaN(parsedGrace) || parsedGrace < 0 || parsedGrace > 30) {
      setValidationError(t("断连宽限期必须是 0 到 30 之间的整数", "Grace period must be between 0 and 30 seconds"));
      return;
    }
    if (Number.isNaN(parsedCooldown) || parsedCooldown < 5 || parsedCooldown > 120) {
      setValidationError(t("解锁保护期必须是 5 到 120 之间的整数", "Unlock cooldown must be between 5 and 120 seconds"));
      return;
    }

    const payload: Config = {
      ...draft,
      rssiThreshold: parsedThreshold,
      rssiHoldSec: parsedHold,
      gracePeriodSec: parsedGrace,
      unlockCooldownSec: parsedCooldown,
    };

    setValidationError(null);
    await onSave(payload);
    setDraft(payload);
    setNums(toNumericDrafts(payload));
    setIsDirty(false);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const sliderVal = Number.isNaN(Number.parseInt(nums.rssiThreshold, 10))
    ? draft.rssiThreshold
    : Math.max(-100, Math.min(-40, Number.parseInt(nums.rssiThreshold, 10)));

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <Sliders size={16} color="#3b82f6" />
          {t("防误锁策略与双端蓝牙参数配置", "Anti-False-Lock & Bluetooth Settings")}
          {isDirty && (
            <span className="badge" style={{ background: "rgba(245,158,11,0.18)", color: "#fcd34d", fontSize: 11 }}>
              {t("有未保存修改", "Unsaved changes")}
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {savedNotice && <span style={{ fontSize: 12, color: "#34d399" }}>{t("已保存并立即生效", "Saved")}</span>}
          <button className="btn" disabled={busy || !isDirty} onClick={handleReset}>
            <RotateCcw size={14} />
            {t("还原", "Reset")}
          </button>
          <button className={`btn ${isDirty ? "btn-primary" : ""}`} disabled={busy} onClick={() => void handleSave()}>
            <Save size={14} />
            {t("保存配置", "Save Changes")}
          </button>
        </div>
      </div>

      {validationError && (
        <div className="alert-box alert-red" style={{ marginBottom: 14, padding: "10px 14px" }}>
          <span style={{ color: "#fecaca", fontSize: 13 }}>{validationError}</span>
        </div>
      )}

      <div className="field-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t("锁屏触发模式", "Lock Trigger Mode")}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {t(
              "严格断连在 Mac 与 Win 上完全一致；近距 RSSI 可在离开工位 2~4 米时提前触发",
              "Strict disconnect works identically on Mac & Win; RSSI proximity locks when walking 2–4m away"
            )}
            {!connectedRssiSupported ? t("（Windows 端推荐严格断连）", " (Strict disconnect recommended on Windows)") : ""}
          </div>
        </div>
        <select
          className="select"
          value={draft.lockMode}
          onChange={(e) => patchDraft({ lockMode: e.target.value as LockMode })}
        >
          <option value="rssi_proximity">{t("近距信号模式（RSSI 离身即锁 · 默认）", "RSSI Proximity (Walk-Away Lock · Default)")}</option>
          <option value="disconnect_only">{t("严格断连模式（仅彻底断连锁屏）", "Strict Disconnect (Disconnect Only)")}</option>
        </select>
      </div>

      <div className="field-row" style={{ alignItems: "flex-start", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t("RSSI 离身锁屏阈值 & 持续秒数", "RSSI Threshold & Hold Duration")}</div>
            <div className="muted" style={{ fontSize: 12 }}>
              {t(
                "iPhone 建立 BLE 连接后会自动降功率省电（工位常态约 -68 ~ -75 dBm），建议设在基线以下 8~10 dBm",
                "iOS lowers BLE TX power while connected (~-68 to -75 dBm at desk); set 8–10 dBm below desk baseline"
              )}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            {currentRssi !== null && (
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: "6px 10px", fontSize: 12 }}
                onClick={handleCalibrateDesk}
              >
                <Crosshair size={13} />
                {t("按当前工位校准", "Calibrate Desk")} ({currentRssi.toFixed(0)} →{" "}
                {Math.max(-96, Math.min(-55, Math.round(currentRssi) - 10))} dBm)
              </button>
            )}
            <input
              type="text"
              inputMode="numeric"
              className="input mono"
              style={{ width: 72, textAlign: "center" }}
              value={nums.rssiThreshold}
              onChange={(e) => patchNum("rssiThreshold", e.target.value)}
            />
            <span className="muted">dBm /</span>
            <input
              type="text"
              inputMode="numeric"
              className="input mono"
              style={{ width: 56, textAlign: "center" }}
              value={nums.rssiHoldSec}
              onChange={(e) => patchNum("rssiHoldSec", e.target.value)}
            />
            <span className="muted">{t("秒", "sec")}</span>
          </div>
        </div>
        <div style={{ width: "100%" }}>
          <input
            type="range"
            min={-98}
            max={-50}
            value={sliderVal}
            style={{ width: "100%", accentColor: "#3b82f6" }}
            onChange={(e) => patchNum("rssiThreshold", e.target.value)}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#64748b" }}>
            <span>{t("-98 dBm（更宽松）", "-98 dBm (Relaxed)")}</span>
            <span>
              {t(
                `当前设定：${sliderVal} dBm（回升至 ${sliderVal + draft.rssiHysteresis} dBm 取消）`,
                `Set: ${sliderVal} dBm (Recovers at ${sliderVal + draft.rssiHysteresis} dBm)`
              )}
            </span>
            <span>{t("-50 dBm（更严格）", "-50 dBm (Strict)")}</span>
          </div>
        </div>
      </div>

      <div className="field-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t("断连宽限期（防瞬断抖动）", "Disconnect Grace Period")}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {t("断开或信号超限后倒计时 N 秒再锁屏；期间信号恢复或点取消即撤销", "Countdown before locking; auto-cancels if signal recovers")}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input
            type="text"
            inputMode="numeric"
            className="input mono"
            style={{ width: 68, textAlign: "center" }}
            value={nums.gracePeriodSec}
            onChange={(e) => patchNum("gracePeriodSec", e.target.value)}
          />
          <span className="muted">{t("秒", "sec")}</span>
        </div>
      </div>

      <div className="field-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t("解锁 / 唤醒保护期", "Unlock / Wake Cooldown")}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {t("手动解锁或电脑唤醒后暂停触发锁屏 N 秒，给系统蓝牙留足回连时间", "Immunity window after unlock/wake so Bluetooth can reconnect")}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input
            type="text"
            inputMode="numeric"
            className="input mono"
            style={{ width: 68, textAlign: "center" }}
            value={nums.unlockCooldownSec}
            onChange={(e) => patchNum("unlockCooldownSec", e.target.value)}
          />
          <span className="muted">{t("秒", "sec")}</span>
        </div>
      </div>

      <div className="field-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t("防死锁护栏：仅在「已连上 → 断开」时锁屏", "Anti-Deadlock: Lock Only After Connected")}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {t("强烈建议保持开启。手机忘在别处、手动解锁电脑时绝不循环重锁", "Recommended ON. Prevents instant re-lock loops when unlocking without your phone")}
          </div>
        </div>
        <button
          type="button"
          className={`switch ${draft.lockOnlyAfterConnected ? "on" : ""}`}
          onClick={() => patchDraft({ lockOnlyAfterConnected: !draft.lockOnlyAfterConnected })}
        />
      </div>

      <div className="field-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t("电脑主动关闭蓝牙时也触发锁屏", "Lock When Host Bluetooth Turns Off")}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {t("默认关闭，避免自己在系统设置关蓝牙时误锁", "Off by default to prevent accidental locks when toggling PC Bluetooth")}
          </div>
        </div>
        <button
          type="button"
          className={`switch ${draft.lockOnHostBtOff ? "on" : ""}`}
          onClick={() => patchDraft({ lockOnHostBtOff: !draft.lockOnHostBtOff })}
        />
      </div>

      <div className="field-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t("经典蓝牙主动探测兜底（IOBluetooth / Winsock）", "Classic Bluetooth Active Probe Fallback")}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {t("BLE 长连接不稳定时的备用探测通道", "Secondary probe engine if BLE persistent link becomes unstable")}
          </div>
        </div>
        <button
          type="button"
          className={`switch ${draft.classicFallbackEnabled ? "on" : ""}`}
          onClick={() => patchDraft({ classicFallbackEnabled: !draft.classicFallbackEnabled })}
        />
      </div>

      <div className="field-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>
            {t(`系统锁屏底层方式（当前平台：${platform}）`, `OS Screen Lock Method (${platform})`)}
          </div>
          <div className="muted" style={{ fontSize: 12 }}>
            {t("自动模式在 macOS 用 SACLockScreenImmediate，Windows 用 LockWorkStation", "Auto uses SACLockScreenImmediate on macOS and LockWorkStation on Windows")}
          </div>
        </div>
        <select
          className="select"
          value={draft.lockMethod}
          onChange={(e) => patchDraft({ lockMethod: e.target.value as LockMethod })}
        >
          <option value="auto">{t("自动匹配（推荐）", "Auto (Recommended)")}</option>
          <option value="sac_immediate">macOS: SACLockScreenImmediate</option>
          <option value="pmset_sleep">macOS: pmset displaysleepnow</option>
          <option value="hotkey">macOS: Ctrl+Cmd+Q</option>
          <option value="lock_workstation">Windows: LockWorkStation()</option>
        </select>
      </div>

      <div className="field-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>
            {t("锁屏后立即熄灭屏幕（等效锁屏按 Esc）", "Turn Off Display Immediately After Locking")}
          </div>
          <div className="muted" style={{ fontSize: 12 }}>
            {t(
              "锁屏 0.8 秒后自动关闭显示器（macOS 调 pmset displaysleepnow / Windows 发熄屏指令），不断网、不休眠后台任务",
              "Powers off the display 0.8s after locking without suspending background apps or network"
            )}
          </div>
        </div>
        <button
          type="button"
          className={`switch ${draft.sleepDisplayOnLock ? "on" : ""}`}
          onClick={() => patchDraft({ sleepDisplayOnLock: !draft.sleepDisplayOnLock })}
        />
      </div>

      <div className="field-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t("演练模式（Dry-Run）", "Dry-Run Mode")}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {t("开启后仅模拟并记录日志，不实际锁定系统；校准满意后关闭即可立即生效", "Simulates locks without locking OS — disable when ready for live locking")}
          </div>
        </div>
        <button
          type="button"
          className={`switch ${draft.dryRun ? "on" : ""}`}
          onClick={() => patchDraft({ dryRun: !draft.dryRun })}
        />
      </div>

      <div className="field-row">
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t("开机自启", "Launch at Login")}</div>
          <div className="muted" style={{ fontSize: 12 }}>
            {t("macOS 写入 LaunchAgent，Windows 写入当前用户注册表 Run 项", "Registers macOS LaunchAgent or Windows HKCU Run key")}
          </div>
        </div>
        <button
          type="button"
          className={`switch ${draft.launchAtLogin ? "on" : ""}`}
          onClick={() => patchDraft({ launchAtLogin: !draft.launchAtLogin })}
        />
      </div>
    </div>
  );
}
