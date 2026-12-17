import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Laptop,
  Monitor,
  RefreshCw,
  Terminal,
} from "lucide-react";
import { getAgentBaseUrl, isRemoteHosted, setAgentBaseUrl } from "../api/client";
import { useI18n } from "../i18n";

interface Props {
  connected: boolean;
  checking: boolean;
  onRetry: () => void;
}

const MAC_INSTALL_CMD =
  "curl -fsSL https://home.zhaoyouning.com/bluelock/downloads/install-macos.sh | bash";

export function DownloadAgentPanel({ connected, checking, onRetry }: Props) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const [agentInput, setAgentInput] = useState(() => getAgentBaseUrl() || "http://127.0.0.1:17890");
  const baseUrl = import.meta.env.BASE_URL || "/";
  const downloadPrefix = `${baseUrl.replace(/\/+$/, "")}/downloads`;
  const remote = isRemoteHosted();
  const isSafari =
    typeof navigator !== "undefined" &&
    /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(MAC_INSTALL_CMD);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleApplyAgent = () => {
    setAgentBaseUrl(agentInput);
    onRetry();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <img
              src={`${baseUrl}logo.svg`}
              alt="BlueLock"
              width={28}
              height={28}
              style={{ borderRadius: 7, display: "block" }}
            />
            {connected
              ? t("本机超轻量菜单栏代理已连接", "Local Lightweight Menu Bar Agent Connected")
              : t("第一步：在本机启动超轻量菜单栏工具（约 3.8 MB）", "Step 1: Launch the Lightweight Menu Bar App (~3.8 MB)")}
          </div>
          <button className="btn btn-primary" disabled={checking} onClick={onRetry}>
            <RefreshCw size={14} />
            {checking ? t("检测中...", "Checking...") : t("重新检测本机代理", "Retry Connection")}
          </button>
        </div>

        <p className="muted" style={{ lineHeight: 1.65 }}>
          {t(
            "蓝牙连接 iPhone 与瞬时锁定系统屏幕必须由本机原生权限完成。BlueLock 桌面端采用原生菜单栏 / 系统托盘图形面板（无 Electron、不占 Dock、常驻仅 ~20 MB 内存），点击顶部菜单栏直接展开实时信号波形图，本网页直连本机 127.0.0.1:17890，零数据上传云端。",
            "Bluetooth IRK bonding and instant OS screen locking run locally via native macOS/Windows APIs. BlueLock lives cleanly in your menu bar / system tray (~20 MB RAM, no Electron, no Dock icon) with a live RSSI graph popover and talks only to 127.0.0.1:17890."
          )}
        </p>

        {!connected && remote && isSafari && (
          <div className="alert-box alert-sky" style={{ marginTop: 14 }}>
            <div style={{ fontSize: 13 }}>
              <strong style={{ color: "#bae6fd" }}>{t("Safari 浏览器提示：", "Safari Note: ")}</strong>
              {t(
                "Safari 默认限制 HTTPS 页面访问本机 http://127.0.0.1。如已启动菜单栏工具，建议用 Chrome / Edge，或直接打开本地控制台：",
                "Safari blocks HTTPS pages from calling local http://127.0.0.1. Use Chrome/Edge or open the local console directly:"
              )}
            </div>
            <a className="btn btn-primary" href={agentInput} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={14} />
              {t("打开本地控制台", "Open Local Console")}
            </a>
          </div>
        )}
      </div>

      <div className="grid-2">
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img
                src={`${baseUrl}logo.svg`}
                alt="BlueLock.app Icon"
                width={38}
                height={38}
                style={{ borderRadius: 9, display: "block", boxShadow: "0 6px 14px rgba(0,0,0,0.35)" }}
              />
              <div>
                <div className="card-title" style={{ gap: 6 }}>
                  <Laptop size={15} color="#60a5fa" />
                  {t("macOS 顶部菜单栏版（Apple Silicon）", "macOS Menu Bar App (Apple Silicon)")}
                </div>
                <div className="muted" style={{ fontSize: 11.5 }}>
                  {t("BlueLock.app · SwiftUI 下拉状态图 · 无 Dock 图标", "BlueLock.app · SwiftUI Signal Popover · No Dock Icon")}
                </div>
              </div>
            </div>
            <span className="badge" style={{ background: "rgba(16,185,129,0.16)", color: "#6ee7b7" }}>
              ~3.8 MB
            </span>
          </div>

          <ul className="muted" style={{ paddingLeft: 18, lineHeight: 1.75, fontSize: 13 }}>
            <li>{t("原生 SwiftUI 下拉状态卡片，内置实时 RSSI 信号波形图、电量与中英文切换", "Native SwiftUI dropdown status card with live RSSI waveform, battery & ZH/EN toggle")}</li>
            <li>{t("内置 CoreBluetooth iPhone IRK 绑定 + SACLockScreenImmediate 瞬时锁屏", "CoreBluetooth iPhone IRK bonding + instant SACLockScreenImmediate locking")}</li>
            <li>{t("支持一键暂停 30m/2h、切近距/断连模式、取消宽限倒计时与直达网页端", "Quick pause, mode toggle, cancel countdown & one-click web console")}</li>
          </ul>

          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: "#090d14",
              border: "1px solid rgba(148,163,184,0.2)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 6,
                fontSize: 11.5,
                color: "#94a3b8",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                <Terminal size={12} />{" "}
                {t("推荐：终端一行安装并启动（自动清除隔离属性）", "Recommended: 1-line Terminal install & launch")}
              </span>
              <button
                className="btn"
                style={{ padding: "4px 8px", fontSize: 11.5 }}
                onClick={() => void handleCopy()}
              >
                {copied ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                {copied ? t("已复制", "Copied") : t("复制命令", "Copy")}
              </button>
            </div>
            <code className="mono" style={{ fontSize: 12, color: "#93c5fd", wordBreak: "break-all", display: "block" }}>
              {MAC_INSTALL_CMD}
            </code>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: "auto" }}>
            <a className="btn btn-primary" href={`${downloadPrefix}/BlueLock-macOS-arm64.zip`} download>
              <Download size={15} />
              {t("下载 BlueLock-macOS-arm64.zip", "Download macOS Zip")}
            </a>
            <a className="btn" href={`${downloadPrefix}/install-macos.sh`} target="_blank" rel="noopener noreferrer">
              {t("查看安装脚本", "View Script")}
            </a>
          </div>
        </div>

        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img
                src={`${baseUrl}logo.svg`}
                alt="BlueLock Windows Icon"
                width={38}
                height={38}
                style={{ borderRadius: 9, display: "block", boxShadow: "0 6px 14px rgba(0,0,0,0.35)" }}
              />
              <div>
                <div className="card-title" style={{ gap: 6 }}>
                  <Monitor size={15} color="#38bdf8" />
                  {t("Windows 10/11 任务栏托盘版（x64）", "Windows 10/11 Tray App (x64)")}
                </div>
                <div className="muted" style={{ fontSize: 11.5 }}>
                  {t("BlueLock.ico · 托盘实时波形弹层 · 无黑框常驻", "BlueLock.ico · Live Tray Flyout Graph · Silent")}
                </div>
              </div>
            </div>
            <span className="badge" style={{ background: "rgba(56,189,248,0.16)", color: "#7dd3fc" }}>
              ~2.9 MB
            </span>
          </div>

          <ul className="muted" style={{ paddingLeft: 18, lineHeight: 1.75, fontSize: 13 }}>
            <li>{t("左键任务栏图标展开暗色 GDI+ 实时 RSSI 波形弹层，支持中英文切换", "Left-click taskbar tray for live GDI+ RSSI graph flyout & ZH/EN toggle")}</li>
            <li>{t("内置 WinRT GattSession.MaintainConnection + LockWorkStation()", "WinRT GattSession.MaintainConnection + native LockWorkStation()")}</li>
            <li>{t("解压后右键 install-windows.ps1 即可构建 WinRT 助手并静默常驻托盘", "Unzip and run install-windows.ps1 to build WinRT helper & run silently")}</li>
          </ul>

          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: "rgba(11,15,23,0.65)",
              border: "1px solid rgba(148,163,184,0.15)",
              fontSize: 12,
              color: "#94a3b8",
              lineHeight: 1.6,
            }}
          >
            {t(
              "压缩包内含预编译 lockd.exe、无窗口启动器 BlueLock.vbs、BlueLock.ico 图标及原生 WinRT 托盘助手源码（需 .NET 8 SDK）。",
              "Includes prebuilt lockd.exe, silent BlueLock.vbs launcher, BlueLock.ico icon, and native WinRT tray helper source (.NET 8 SDK required on Windows)."
            )}
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: "auto" }}>
            <a className="btn btn-primary" href={`${downloadPrefix}/BlueLock-Windows-x64.zip`} download>
              <Download size={15} />
              {t("下载 BlueLock-Windows-x64.zip", "Download Windows Zip")}
            </a>
          </div>
        </div>
      </div>

      {remote && (
        <div className="card">
          <div className="card-header" style={{ marginBottom: 8 }}>
            <div className="card-title" style={{ fontSize: 14 }}>
              {t("本机代理连接地址", "Local Agent Endpoint")}
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <input
              type="text"
              className="input mono"
              style={{ flex: 1, minWidth: 220 }}
              value={agentInput}
              onChange={(e) => setAgentInput(e.target.value)}
            />
            <button className="btn btn-primary" onClick={handleApplyAgent}>
              {t("保存并重连", "Save & Reconnect")}
            </button>
            <a className="btn" href={agentInput} target="_blank" rel="noopener noreferrer">
              <ExternalLink size={14} />
              {t("直连本地页", "Open Local UI")}
            </a>
          </div>
          <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>
            {t(
              "首次在 Chrome / Edge 连接本机代理时，若浏览器顶部弹出「允许访问本地网络设备」，请点击允许。",
              "If Chrome/Edge prompts to allow access to local network devices on first connect, click Allow."
            )}
          </p>
        </div>
      )}
    </div>
  );
}
