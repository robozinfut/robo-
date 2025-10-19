# RoboCtrl — App + PWA (tudo na raiz)

Entrega composta por:
- ✅ **APP Android (APK via MIT App Inventor)** — conecta no **HC-06** (competição).
- 🌐 **PWA (site instalável)** — conecta via **BLE/ESP32** (opcional).
- ⚙️ **Firmware Arduino universal** (TB6612 ou L298N) com failsafe & rampa.
- 🔠 **Protocolo único** por texto: `MOVE/TURN/STOP/STATUS?`.

## Como usar (3 passos)
1. **Robô (Arduino + HC-06)** → grave `firmware_arduino_hc06.ino` (escolha sua ponte H com `#define`).
2. **APP (APK)** → siga `AppInventor_HC06_Guia.md` e gere o `.apk`. Instale no Android.
3. **(Opcional) PWA BLE** → ative GitHub Pages e abra `index.html` no Chrome Android (BLE).

## Estrutura (raiz)
`README.md`, `CONTROL_PROTOCOL.md`, `CHECKLIST.txt`, `APP_PASSO_A_PASSO.txt`,  
`AppInventor_HC06_Guia.md`, `firmware_arduino_hc06.ino`, `firmware_esp32_ble.ino`,  
`index.html`, `style.css`, `app.js`, `ble.js`, `manifest.json`, `service-worker.js`,  
`logo.svg`, `robot1.svg`, `robot2.svg`, `robot3.svg`, `click.wav`, `beep.wav`.

> **Competição**: controle oficial é **APK + HC-06**.  
> **Site** (PWA) funciona com **ESP32 BLE** (limitação dos navegadores).
