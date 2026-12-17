# bluelock-frontend

React 19 + TypeScript + Vite web control center for **BlueLock** (iPhone Bluetooth Proximity Screen Lock for macOS & Windows).

## Features

- Live SSE monitoring dashboard with real-time raw vs. EWMA smoothed RSSI waveform
- Guided 4-step zero-app iPhone BLE IRK pairing wizard
- Anti-false-lock & proximity calibration settings (one-click desk calibration, grace period, unlock cooldown, anti-deadlock toggle, dry-run mode)
- Bilingual **Chinese / English (`中文 / EN`)** switcher synchronized with the native macOS/Windows tray app
- Remote hosting support (`VITE_BASE_PATH=/bluelock/`) talking directly to local `127.0.0.1:17890` + lightweight client download onboarding
- Built-in Simulator Lab controls when connected to `--driver=sim`

## Development

```bash
npm install
npm run dev        # Vite dev server on :5173 proxying /api -> 127.0.0.1:17890
npm run typecheck
npm run test
npm run build
```
