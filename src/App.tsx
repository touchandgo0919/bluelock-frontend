import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Download,
  FlaskConical,
  Globe,
  LayoutDashboard,
  PanelTop,
  Settings,
  Smartphone,
} from "lucide-react";
import { api, isRemoteHosted, useBlueLock } from "./api/client";
import { DownloadAgentPanel } from "./components/DownloadAgentPanel";
import { EventTimeline } from "./components/EventTimeline";
import { PairingWizard } from "./components/PairingWizard";
import { RssiChart } from "./components/RssiChart";
import { SettingsPanel } from "./components/SettingsPanel";
import { SimulatorLab } from "./components/SimulatorLab";
import { StatusHero } from "./components/StatusHero";
import { TrayPopover } from "./components/TrayPopover";
import { useI18n } from "./i18n";
import type { Config, SimActionPayload } from "./types/bluelock";

type Tab = "dashboard" | "tray" | "pairing" | "settings" | "download" | "simulator";

export function App() {
  const { lang, setLang, t } = useI18n();
  const { snapshot, events, connected, checking, error, setError, setEvents, reconnect } =
    useBlueLock();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [busy, setBusy] = useState(false);
  const remote = isRemoteHosted();
  const showBackHome = remote || (import.meta.env.BASE_URL && import.meta.env.BASE_URL !== "/");

  // Sync language when switched from native macOS Menu Bar / Windows Tray app.
  const backendLang = snapshot?.config.language;
  useEffect(() => {
    if ((backendLang === "zh" || backendLang === "en") && backendLang !== lang) {
      setLang(backendLang);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [backendLang]);

  const handleToggleLanguage = () => {
    const next = lang === "zh" ? "en" : "zh";
    setLang(next);
    if (snapshot) {
      void api.updateConfig({ ...snapshot.config, language: next }).catch(() => {});
    }
  };

  const runAction = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("请求执行失败", "Request failed"));
    } finally {
      setBusy(false);
    }
  };

  const navItems: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: t("监控总览", "Dashboard"), icon: LayoutDashboard },
    { id: "tray", label: t("托盘状态卡片", "Tray Popover"), icon: PanelTop },
    { id: "pairing", label: t("iPhone IRK 绑定", "iPhone Pairing"), icon: Smartphone },
    { id: "settings", label: t("防误锁与设置", "Settings"), icon: Settings },
    { id: "download", label: t("下载菜单栏客户端", "Download App"), icon: Download },
    { id: "simulator", label: t("蓝牙仿真实验室", "Simulator Lab"), icon: FlaskConical },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {showBackHome && (
            <a
              href="/"
              className="nav-item"
              style={{
                textDecoration: "none",
                padding: "7px 10px",
                fontSize: 12.5,
                color: "#93c5fd",
                borderColor: "rgba(59,130,246,0.22)",
                background: "rgba(59,130,246,0.08)",
                flex: 1,
              }}
            >
              <ArrowLeft size={14} />
              {t("返回导航", "Home")}
            </a>
          )}
          <button
            type="button"
            className="btn"
            style={{
              padding: "7px 10px",
              fontSize: 12,
              flex: showBackHome ? undefined : 1,
            }}
            onClick={handleToggleLanguage}
            title={t("切换为英文", "Switch to Chinese")}
          >
            <Globe size={13} />
            {lang === "zh" ? "EN" : "中文"}
          </button>
        </div>

        <div className="brand">
          <img
            src={`${import.meta.env.BASE_URL}logo.svg`}
            alt="BlueLock Logo"
            width={40}
            height={40}
            style={{
              borderRadius: 10,
              display: "block",
              flexShrink: 0,
              boxShadow: "0 6px 16px rgba(37, 99, 235, 0.35)",
            }}
          />
          <div>
            <h1>BlueLock</h1>
            <span>{t("Mac & Win · iPhone 零 App", "Mac & Win · Zero iOS App")}</span>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${tab === item.id ? "active" : ""}`}
                onClick={() => setTab(item.id)}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              className="dot"
              style={{ background: connected ? "#10b981" : "#f59e0b" }}
            />
            <strong>
              {connected
                ? t("本机代理已连接", "Local Agent Connected")
                : t("未检测到本机代理", "Local Agent Not Running")}
            </strong>
          </div>
          {snapshot ? (
            <>
              <div className="mono" style={{ fontSize: 11 }}>
                {t("驱动", "Driver")}: {snapshot.driver} ({snapshot.platform})
              </div>
              <div className="mono" style={{ fontSize: 11 }}>
                {t("锁屏统计", "Locks")}: {snapshot.lockCount} / {snapshot.simulatedLockCount}{" "}
                {t("演练", "sim")}
              </div>
            </>
          ) : (
            <div style={{ fontSize: 11 }}>
              {t("请下载并启动超轻量菜单栏客户端", "Download & launch the menu bar app")}
            </div>
          )}
        </div>
      </aside>

      <main className="main-area">
        {error && snapshot && (
          <div className="alert-box alert-red">
            <span style={{ color: "#fecaca", fontSize: 13 }}>{error}</span>
            <button className="btn" style={{ padding: "5px 10px" }} onClick={() => setError(null)}>
              {t("关闭", "Dismiss")}
            </button>
          </div>
        )}

        {tab === "download" || !snapshot ? (
          <DownloadAgentPanel
            connected={connected}
            checking={checking}
            onRetry={reconnect}
          />
        ) : (
          <>
            {tab === "dashboard" && (
              <>
                <StatusHero
                  snapshot={snapshot}
                  busy={busy}
                  onCancelGrace={() => void runAction(() => api.cancelGrace())}
                  onPause={(m) => void runAction(() => api.pause(m))}
                  onResume={() => void runAction(() => api.resume())}
                  onLockNow={() => void runAction(() => api.lockNow())}
                  onGoPair={() => setTab("pairing")}
                  onDisableDryRun={() =>
                    void runAction(() =>
                      api.updateConfig({ ...snapshot.config, dryRun: false })
                    )
                  }
                />
                <RssiChart snapshot={snapshot} />
                {snapshot.capabilities.simulatorControls && (
                  <SimulatorLab
                    snapshot={snapshot}
                    busy={busy}
                    onSimAction={(p: SimActionPayload) => runAction(() => api.simAction(p))}
                  />
                )}
                <EventTimeline
                  events={events}
                  onClear={() =>
                    void runAction(async () => {
                      await api.clearEvents();
                      setEvents([]);
                    })
                  }
                />
              </>
            )}

            {tab === "tray" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
                <div style={{ textAlign: "center", maxWidth: 520 }}>
                  <h2 style={{ fontSize: 18 }}>
                    {t("菜单栏 / 系统托盘下拉状态卡片（1:1 实时联调）", "Menu Bar / System Tray Visual Popover")}
                  </h2>
                  <p className="muted" style={{ marginTop: 4 }}>
                    {t(
                      "与桌面常驻菜单栏（macOS SwiftUI Popover / Windows 托盘弹层）共享同一状态源与实时信号图。",
                      "Mirrors the native macOS SwiftUI popover and Windows tray flyout with live RSSI graph."
                    )}
                  </p>
                </div>
                <TrayPopover
                  snapshot={snapshot}
                  busy={busy}
                  onPause={(m) => void runAction(() => api.pause(m))}
                  onResume={() => void runAction(() => api.resume())}
                  onCancelGrace={() => void runAction(() => api.cancelGrace())}
                  onLockNow={() => void runAction(() => api.lockNow())}
                  onSelectDevice={(id) => void runAction(() => api.selectDevice(id))}
                  onOpenSettings={() => setTab("settings")}
                  onToggleLanguage={handleToggleLanguage}
                />
              </div>
            )}

            {tab === "pairing" && (
              <PairingWizard
                snapshot={snapshot}
                busy={busy}
                onStartScan={() => void runAction(() => api.startScan(15))}
                onStopScan={() => void runAction(() => api.stopScan())}
                onPair={(id, name, addr) => void runAction(() => api.pairDevice(id, name, addr))}
                onSelect={(id) => void runAction(() => api.selectDevice(id))}
                onRemove={(id) => void runAction(() => api.removeDevice(id))}
              />
            )}

            {tab === "settings" && (
              <SettingsPanel
                config={snapshot.config}
                platform={snapshot.platform}
                connectedRssiSupported={snapshot.capabilities.connectedRssi}
                currentRssi={
                  snapshot.activeDevice?.connected
                    ? snapshot.activeDevice.smoothedRssi || snapshot.activeDevice.rssi
                    : null
                }
                busy={busy}
                onSave={(cfg: Config) => runAction(() => api.updateConfig(cfg))}
              />
            )}

            {tab === "simulator" && (
              <>
                <StatusHero
                  snapshot={snapshot}
                  busy={busy}
                  onCancelGrace={() => void runAction(() => api.cancelGrace())}
                  onPause={(m) => void runAction(() => api.pause(m))}
                  onResume={() => void runAction(() => api.resume())}
                  onLockNow={() => void runAction(() => api.lockNow())}
                  onGoPair={() => setTab("pairing")}
                  onDisableDryRun={() =>
                    void runAction(() =>
                      api.updateConfig({ ...snapshot.config, dryRun: false })
                    )
                  }
                />
                <SimulatorLab
                  snapshot={snapshot}
                  busy={busy}
                  onSimAction={(p: SimActionPayload) => runAction(() => api.simAction(p))}
                />
                <EventTimeline
                  events={events}
                  onClear={() =>
                    void runAction(async () => {
                      await api.clearEvents();
                      setEvents([]);
                    })
                  }
                />
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
