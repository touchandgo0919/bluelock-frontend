import { BluetoothSearching, CheckCircle2, ShieldCheck, Smartphone, Trash2 } from "lucide-react";
import { useI18n } from "../i18n";
import type { StatusSnapshot } from "../types/bluelock";

interface Props {
  snapshot: StatusSnapshot;
  busy: boolean;
  onStartScan: () => void;
  onStopScan: () => void;
  onPair: (deviceId: string, name: string, address: string) => void;
  onSelect: (deviceId: string) => void;
  onRemove: (deviceId: string) => void;
}

export function PairingWizard({
  snapshot,
  busy,
  onStartScan,
  onStopScan,
  onPair,
  onSelect,
  onRemove,
}: Props) {
  const { t } = useI18n();
  const isScanning = snapshot.state === "scanning";
  const isBonded = Boolean(snapshot.activeDevice?.bonded && snapshot.activeDevice?.connected);
  const currentStep = isBonded ? 4 : snapshot.discoveredDevices.length > 0 ? 3 : isScanning ? 2 : 1;

  const steps = [
    { n: 1, title: t("1. 打开 iPhone 蓝牙页", "1. Open iPhone Bluetooth"), desc: t("无需装任何 App", "Zero iOS app needed") },
    { n: 2, title: t("2. 扫描发现设备", "2. Scan Nearby BLE"), desc: t("识别 Apple BLE 信号", "Detects Apple devices") },
    { n: 3, title: t("3. 触发 IRK 绑定", "3. Bond via GATT IRK"), desc: t("读取 ANCS/0x1805 加密特征", "Triggers native iOS Pair") },
    { n: 4, title: t("4. 长连接守护生效", "4. Persistent Guard Active"), desc: t("自动抵御 15 分钟 MAC 轮换", "Survives 15m MAC rotation") },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Smartphone size={17} color="#3b82f6" />
            {t("iPhone 零 App BLE IRK 一次性绑定向导", "Zero-App iPhone BLE IRK Pairing Wizard")}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {isScanning ? (
              <button className="btn btn-danger" disabled={busy} onClick={onStopScan}>
                {t("停止扫描", "Stop Scan")}
              </button>
            ) : (
              <button className="btn btn-primary" disabled={busy} onClick={onStartScan}>
                <BluetoothSearching size={15} />
                {t("扫描附近 iPhone", "Scan Nearby iPhones")}
              </button>
            )}
          </div>
        </div>

        <div className="stepper">
          {steps.map((s) => {
            const cls = s.n < currentStep ? "done" : s.n === currentStep ? "current" : "";
            return (
              <div key={s.n} className={`step-pill ${cls}`}>
                <div style={{ fontWeight: 600 }}>{s.title}</div>
                <div style={{ fontSize: 11, opacity: 0.8, marginTop: 3 }}>{s.desc}</div>
              </div>
            );
          })}
        </div>

        {snapshot.driver === "simulator" && (
          <div
            style={{
              padding: "12px 14px",
              borderRadius: 12,
              background: "rgba(245,158,11,0.12)",
              border: "1px solid rgba(245,158,11,0.42)",
              fontSize: 13,
              lineHeight: 1.6,
              color: "#fde68a",
              marginBottom: 14,
            }}
          >
            <strong>{t("提示：当前后端运行在仿真驱动（--driver=sim）", "Note: Running in Simulator mode (--driver=sim)")}</strong>
            {t(
              "，扫描到的设备是用于演练的虚拟 Mock 数据。如需扫描真实 iPhone，请运行 macOS/Windows 真机客户端。",
              ". Discovered devices are virtual mock entries. Launch the native macOS/Windows client to scan real iPhones."
            )}
          </div>
        )}

        <div
          style={{
            padding: 14,
            borderRadius: 12,
            background: "rgba(59,130,246,0.08)",
            border: "1px solid rgba(59,130,246,0.28)",
            fontSize: 13,
            lineHeight: 1.6,
            color: "#cbd5e1",
            marginBottom: 16,
          }}
        >
          <strong>{t("操作指引：", "How it works: ")}</strong>
          {t(
            "在你的 iPhone 上打开「设置 → 蓝牙」并停留在该页面（建议把手机放在电脑旁，信号最强排在最前），然后点击右上角「扫描附近 iPhone」。点击连接后，iPhone 会弹出系统原生「蓝牙配对请求」——点一次“配对”即可将 IRK 密钥交给系统底层。",
            "Open Settings → Bluetooth on your iPhone and keep it nearby, then click Scan Nearby iPhones. When connecting, tap Pair on the native iOS Bluetooth Pairing prompt to exchange the IRK key once."
          )}
        </div>

        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
          {t(`扫描发现的附近设备 (${snapshot.discoveredDevices.length})`, `Discovered Nearby Devices (${snapshot.discoveredDevices.length})`)}
        </div>

        {snapshot.discoveredDevices.length === 0 ? (
          <div
            style={{
              padding: 28,
              textAlign: "center",
              borderRadius: 12,
              border: "1px dashed rgba(148,163,184,0.24)",
              color: "#94a3b8",
              fontSize: 13,
            }}
          >
            {isScanning
              ? t("正在扫描附近可连接的 BLE 广播，请确保 iPhone 停留在「设置 → 蓝牙」...", "Scanning connectable BLE advertisements — keep iPhone Settings → Bluetooth open...")
              : t("点击「扫描附近 iPhone」开始发现设备", "Click Scan Nearby iPhones to start discovery")}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {snapshot.discoveredDevices.map((d) => (
              <div
                key={d.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 14px",
                  borderRadius: 12,
                  background: "#182235",
                  border: "1px solid rgba(148,163,184,0.16)",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <strong>{d.name}</strong>
                    {d.isApple && (
                      <span className="badge" style={{ background: "rgba(59,130,246,0.16)", color: "#93c5fd" }}>
                        Apple
                      </span>
                    )}
                    {d.bonded && (
                      <span className="badge" style={{ background: "rgba(16,185,129,0.16)", color: "#6ee7b7" }}>
                        {t("已配对", "Paired")}
                      </span>
                    )}
                  </div>
                  <div className="muted mono" style={{ fontSize: 11.5, marginTop: 3 }}>
                    ID: {d.id} · RSSI: {d.rssi} dBm
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  disabled={busy}
                  onClick={() => onPair(d.id, d.name, d.address)}
                >
                  <ShieldCheck size={14} />
                  {t("连接并绑定 IRK", "Connect & Bond IRK")}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <CheckCircle2 size={16} color="#10b981" />
            {t(`已绑定受信任设备 (${snapshot.pairedDevices.length})`, `Trusted Paired Devices (${snapshot.pairedDevices.length})`)}
          </div>
        </div>
        {snapshot.pairedDevices.length === 0 ? (
          <p className="muted">{t("暂未保存任何已绑定设备。", "No paired devices saved yet.")}</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {snapshot.pairedDevices.map((d) => {
              const isActive = snapshot.activeDevice?.id === d.id;
              return (
                <div
                  key={d.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: "rgba(11,15,23,0.6)",
                    border: isActive
                      ? "1px solid rgba(59,130,246,0.5)"
                      : "1px solid rgba(148,163,184,0.14)",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>
                      {d.name}{" "}
                      {isActive && (
                        <span style={{ color: "#60a5fa", fontSize: 12 }}>
                          {t("（当前主设备）", "(Active Target)")}
                        </span>
                      )}
                    </div>
                    <div className="muted mono" style={{ fontSize: 11.5, marginTop: 2 }}>
                      {d.address} · {t(`IRK 轮换解析 ${d.irkRotations} 次`, `${d.irkRotations} IRK rotations`)}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {!isActive && (
                      <button className="btn" disabled={busy} onClick={() => onSelect(d.id)}>
                        {t("设为监控目标", "Set Active")}
                      </button>
                    )}
                    <button className="btn btn-danger" disabled={busy} onClick={() => onRemove(d.id)}>
                      <Trash2 size={14} />
                      {t("移除", "Remove")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
