import { ScrollText, Trash2 } from "lucide-react";
import { useI18n } from "../i18n";
import type { EventLog } from "../types/bluelock";
import { formatTime } from "../utils/format";

interface Props {
  events: EventLog[];
  onClear: () => void;
}

const LEVEL_STYLES: Record<EventLog["level"], { color: string; bg: string; label: string }> = {
  info: { color: "#93c5fd", bg: "rgba(59,130,246,0.16)", label: "INFO" },
  action: { color: "#6ee7b7", bg: "rgba(16,185,129,0.16)", label: "ACTION" },
  warn: { color: "#fcd34d", bg: "rgba(245,158,11,0.16)", label: "WARN" },
  error: { color: "#fca5a5", bg: "rgba(239,68,68,0.18)", label: "ERROR" },
};

export function EventTimeline({ events, onClear }: Props) {
  const { t } = useI18n();
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">
          <ScrollText size={16} color="#3b82f6" />
          {t(`实时状态迁移与审计事件流 (${events.length})`, `Live State Transitions & Audit Log (${events.length})`)}
        </div>
        <button className="btn" style={{ padding: "6px 10px", fontSize: 12 }} onClick={onClear}>
          <Trash2 size={13} />
          {t("清空", "Clear")}
        </button>
      </div>

      {events.length === 0 ? (
        <p className="muted">{t("暂无事件记录。", "No events recorded yet.")}</p>
      ) : (
        <div className="timeline">
          {events.map((ev) => {
            const st = LEVEL_STYLES[ev.level] ?? LEVEL_STYLES.info;
            return (
              <div key={ev.id} className="timeline-item">
                <span
                  className="mono"
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    padding: "2px 6px",
                    borderRadius: 6,
                    color: st.color,
                    background: st.bg,
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                >
                  {st.label}
                </span>
                <div style={{ flex: 1 }}>
                  <div>{ev.message}</div>
                  <div className="muted mono" style={{ fontSize: 11, marginTop: 2 }}>
                    {formatTime(ev.timestamp)} · {ev.type}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
