import type { Lang } from "../i18n";
import type { LockReason, MachineState } from "../types/bluelock";

export interface StateMeta {
  label: string;
  headline: string;
  tone: "green" | "red" | "sky" | "amber" | "slate" | "blue";
  color: string;
  softBg: string;
}

export function getStateMeta(state: MachineState, lang: Lang = "zh"): StateMeta {
  const tr = (zh: string, en: string) => (lang === "en" ? en : zh);
  switch (state) {
    case "monitoring":
      return {
        label: tr("正常监控中", "Monitoring"),
        headline: tr(
          "BLE 长连接稳定，正在守护当前桌面会话",
          "Persistent BLE link active — guarding your desktop session"
        ),
        tone: "green",
        color: "#10B981",
        softBg: "rgba(16, 185, 129, 0.16)",
      };
    case "grace_period":
      return {
        label: tr("宽限倒计时", "Grace Countdown"),
        headline: tr(
          "检测到离身或断开，倒计时归零后立即锁屏",
          "Proximity drop or disconnect detected — locking when countdown reaches zero"
        ),
        tone: "red",
        color: "#EF4444",
        softBg: "rgba(239, 68, 68, 0.18)",
      };
    case "locking":
      return {
        label: tr("正在锁屏", "Locking"),
        headline: tr("正在调用操作系统瞬时锁屏接口", "Invoking native OS screen lock"),
        tone: "red",
        color: "#EF4444",
        softBg: "rgba(239, 68, 68, 0.22)",
      };
    case "locked":
      return {
        label: tr("屏幕已锁定", "Screen Locked"),
        headline: tr(
          "已暂停高频探测以省电，静待系统解锁事件",
          "Polling paused to save power until system unlock"
        ),
        tone: "slate",
        color: "#94A3B8",
        softBg: "rgba(148, 163, 184, 0.16)",
      };
    case "unlock_cooldown":
      return {
        label: tr("解锁保护期", "Unlock Cooldown"),
        headline: tr(
          "系统刚解锁或唤醒，暂停触发锁屏以等待蓝牙回连",
          "Recently unlocked/woke — pausing lock triggers while Bluetooth reconnects"
        ),
        tone: "sky",
        color: "#38BDF8",
        softBg: "rgba(56, 189, 248, 0.16)",
      };
    case "paused":
      return {
        label: tr("已临时暂停", "Paused"),
        headline: tr(
          "离身自动锁屏已暂停，手机离开不会锁定电脑",
          "Monitoring paused — walking away will not lock your computer"
        ),
        tone: "amber",
        color: "#F59E0B",
        softBg: "rgba(245, 158, 11, 0.16)",
      };
    case "scanning":
      return {
        label: tr("扫描设备中", "Scanning"),
        headline: tr(
          "正在搜索附近开启蓝牙设置的 iPhone",
          "Searching for nearby connectable iPhones"
        ),
        tone: "blue",
        color: "#3B82F6",
        softBg: "rgba(59, 130, 246, 0.16)",
      };
    case "connecting":
      return {
        label: tr("等待首次连接", "Waiting to Connect"),
        headline: tr(
          "正在等待目标 iPhone 回连（防死锁护栏生效中，不会误锁）",
          "Waiting for iPhone to connect (anti-deadlock active — will not lock)"
        ),
        tone: "slate",
        color: "#94A3B8",
        softBg: "rgba(148, 163, 184, 0.16)",
      };
    case "bluetooth_off":
      return {
        label: tr("本机蓝牙已关闭", "Bluetooth Off"),
        headline: tr(
          "电脑蓝牙关闭，已按防误锁策略自动挂起监控",
          "Host Bluetooth is off — monitoring suspended without locking"
        ),
        tone: "slate",
        color: "#64748B",
        softBg: "rgba(100, 116, 139, 0.18)",
      };
    case "adapter_offline":
      return {
        label: tr("蓝牙桥接离线", "Adapter Offline"),
        headline: tr(
          "原生助手进程重连中（安全隔离，绝不触发误锁）",
          "Native helper restarting (isolated — will not trigger false lock)"
        ),
        tone: "amber",
        color: "#F59E0B",
        softBg: "rgba(245, 158, 11, 0.16)",
      };
    default:
      return {
        label: tr("未绑定设备", "No Device Paired"),
        headline: tr(
          "请先完成一次性 iPhone BLE IRK 绑定以启用离身锁屏",
          "Pair your iPhone once via BLE IRK to enable proximity screen lock"
        ),
        tone: "slate",
        color: "#94A3B8",
        softBg: "rgba(148, 163, 184, 0.14)",
      };
  }
}

export function formatLockReason(reason: LockReason, lang: Lang = "zh"): string {
  const tr = (zh: string, en: string) => (lang === "en" ? en : zh);
  switch (reason) {
    case "ble_disconnected":
      return tr("BLE 蓝牙连接断开", "BLE connection lost");
    case "heartbeat_timeout":
      return tr("GATT 心跳连续超时", "GATT heartbeat timeout");
    case "rssi_below_threshold":
      return tr("信号强度持续低于离身阈值", "RSSI stayed below proximity threshold");
    case "classic_probe_failed":
      return tr("经典蓝牙主动探测失败", "Classic Bluetooth probe failed");
    case "host_bluetooth_off":
      return tr("本机蓝牙关闭策略触发", "Host Bluetooth turned off");
    case "manual_test":
      return tr("手动触发锁屏", "Manual lock trigger");
    default:
      return tr("未知原因", "Unknown reason");
  }
}

export function estimateDistanceLabel(rssi: number, lang: Lang = "zh"): string {
  const tr = (zh: string, en: string) => (lang === "en" ? en : zh);
  if (rssi === 0 || rssi < -100) return tr("信号极弱", "Very weak");
  if (rssi >= -64) return tr("贴近电脑 (< 1m)", "Very close (< 1m)");
  if (rssi >= -74) return tr("工位附近 (1~2m)", "At desk (1~2m)");
  if (rssi >= -82) return tr("稍远 / 放口袋 (2~3.5m)", "Pocket / 2~3.5m");
  return tr("已离身范围 (4m+)", "Away (4m+)");
}

export function formatMsCountdown(ms: number, lang: Lang = "zh"): string {
  if (ms <= 0) return "0.0s";
  if (ms < 60_000) {
    return `${(ms / 1000).toFixed(1)}s`;
  }
  const totalSec = Math.ceil(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return lang === "en"
    ? `${mins}m ${secs.toString().padStart(2, "0")}s`
    : `${mins}分${secs.toString().padStart(2, "0")}秒`;
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString("zh-CN", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
