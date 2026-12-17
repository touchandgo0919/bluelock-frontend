import { Activity, Info } from "lucide-react";
import { useI18n } from "../i18n";
import type { StatusSnapshot } from "../types/bluelock";

interface Props {
  snapshot: StatusSnapshot;
}

export function RssiChart({ snapshot }: Props) {
  const { t } = useI18n();
  const samples = snapshot.rssiHistory;
  const threshold = snapshot.config.rssiThreshold;
  const recoverLine = threshold + snapshot.config.rssiHysteresis;
  const rssiModeActive = snapshot.config.lockMode === "rssi_proximity";

  const width = 560;
  const height = 186;
  const padX = 38;
  const padY = 18;
  const minDbm = -100;
  const maxDbm = -35;

  const yFor = (dbm: number) => {
    const clamped = Math.max(minDbm, Math.min(maxDbm, dbm));
    const ratio = (clamped - minDbm) / (maxDbm - minDbm);
    return height - padY - ratio * (height - padY * 2);
  };

  const xFor = (idx: number, total: number) => {
    if (total <= 1) return width - padX;
    return padX + (idx / (total - 1)) * (width - padX * 1.4);
  };

  const rawPoints = samples
    .map((s, i) => `${xFor(i, samples.length).toFixed(1)},${yFor(s.raw).toFixed(1)}`)
    .join(" ");

  const smoothPoints = samples
    .map((s, i) => `${xFor(i, samples.length).toFixed(1)},${yFor(s.smoothed).toFixed(1)}`)
    .join(" ");

  const latest = samples.length > 0 ? samples[samples.length - 1] : null;
  const belowThreshold = rssiModeActive && latest !== null && latest.smoothed <= threshold;

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <Activity size={16} color="#3b82f6" />
          {t("实时 RSSI 信号强度与 EWMA 平滑波形", "Live RSSI Signal & EWMA Smoothed Waveform")}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {!snapshot.capabilities.connectedRssi && (
            <span
              className="badge"
              style={{ background: "rgba(245,158,11,0.14)", color: "#fcd34d", fontWeight: 500 }}
              title={t(
                "Windows WinRT 连接态无公开 ReadRssi 接口，通过被动广播监听提供 RSSI",
                "Windows WinRT has no connected ReadRssi API; passive advertisement RSSI is best-effort"
              )}
            >
              <Info size={12} />
              {t("Windows 建议严格断连模式", "Strict Disconnect Recommended on Windows")}
            </span>
          )}
          <span
            className="badge mono"
            style={{
              background: rssiModeActive ? "rgba(239,68,68,0.16)" : "rgba(148,163,184,0.12)",
              color: rssiModeActive ? "#fca5a5" : "#94a3b8",
              fontSize: 11.5,
            }}
          >
            {rssiModeActive
              ? t(`锁屏阈值 ${threshold} dBm（生效中）`, `Lock ≤ ${threshold} dBm (Active)`)
              : t(`阈值参考 ${threshold} dBm（当前为严格断连模式）`, `Ref ${threshold} dBm (Disconnect Mode)`)}
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", height: 190, display: "block", overflow: "visible" }}
      >
        {[-45, -60, -75, -90].map((tick) => {
          const y = yFor(tick);
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - 10}
                y2={y}
                stroke="rgba(148,163,184,0.12)"
                strokeWidth="1"
              />
              <text
                x={padX - 6}
                y={y + 4}
                textAnchor="end"
                fill="#64748b"
                fontSize="10"
                fontFamily="monospace"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {rssiModeActive && (
          <line
            x1={padX}
            y1={yFor(recoverLine)}
            x2={width - 10}
            y2={yFor(recoverLine)}
            stroke="rgba(16,185,129,0.45)"
            strokeDasharray="3 4"
            strokeWidth="1"
          />
        )}

        <line
          x1={padX}
          y1={yFor(threshold)}
          x2={width - 10}
          y2={yFor(threshold)}
          stroke={rssiModeActive ? "rgba(239,68,68,0.8)" : "rgba(148,163,184,0.35)"}
          strokeDasharray="5 4"
          strokeWidth={rssiModeActive ? "1.5" : "1.1"}
        />

        {samples.length > 1 ? (
          <>
            <polyline
              fill="none"
              stroke="rgba(56,189,248,0.35)"
              strokeWidth="1.3"
              strokeDasharray="2 2"
              points={rawPoints}
            />
            <polyline
              fill="none"
              stroke={belowThreshold ? "#ef4444" : "#3b82f6"}
              strokeWidth="2.4"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={smoothPoints}
            />
            {latest && (
              <circle
                cx={xFor(samples.length - 1, samples.length)}
                cy={yFor(latest.smoothed)}
                r="4"
                fill={belowThreshold ? "#ef4444" : "#60a5fa"}
              />
            )}
          </>
        ) : (
          <text x={width / 2} y={height / 2} textAnchor="middle" fill="#64748b" fontSize="12">
            {t(
              "连接 iPhone 后将在此处实时绘制原始与 EWMA 平滑信号曲线",
              "Connect your iPhone to plot real-time raw and EWMA smoothed RSSI"
            )}
          </text>
        )}
      </svg>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 8,
          fontSize: 12,
          color: "#94a3b8",
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <span>
          {t("实线：EWMA 平滑", "Solid: EWMA")} ({latest ? `${latest.smoothed.toFixed(1)} dBm` : "--"}) ·{" "}
          {t("虚线：原始采样", "Dashed: Raw")} ({latest ? `${latest.raw} dBm` : "--"}) · α=
          {snapshot.config.rssiAlpha}
        </span>
        <span>
          {!rssiModeActive
            ? t("当前仅在连接彻底断开时锁屏", "Locks only on full Bluetooth disconnect")
            : snapshot.rssiLowForMs > 0
              ? t(
                  `持续低信号 ${(snapshot.rssiLowForMs / 1000).toFixed(1)}s / ${snapshot.config.rssiHoldSec}s`,
                  `Low signal ${(snapshot.rssiLowForMs / 1000).toFixed(1)}s / ${snapshot.config.rssiHoldSec}s`
                )
              : t("信号正常", "Signal healthy")}
        </span>
      </div>
    </div>
  );
}
