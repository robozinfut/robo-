# MIT App Inventor — Guia Rápido (HC-06)

## Componentes
- BluetoothClient1
- ListPicker1 (Text: "Conectar")
- LabelStatus ("Desconectado")
- SliderVel (0–100; Value=60)
- Buttons: BtnFrente, BtnRe, BtnEsq, BtnDir, BtnStop, BtnBeep
- CanvasJoystick (200x200)
- ClockSend (TimerInterval=100, Enabled=false)
- ClockKeepAlive (TimerInterval=300, Enabled=true)
- PlayerClick, PlayerBeep (sons opcionais)
- TinyDB1 (preferências)

## Blocos principais
- `ListPicker1.BeforePicking` → `Elements = BluetoothClient1.AddressesAndNames`
- `ListPicker1.AfterPicking` → `if BluetoothClient1.Connect(Selection) then LabelStatus.Text = "Conectado a " + Selection`
- **Procedure `Send(cmd)`** → `BluetoothClient1.SendText(cmd + "\n")`
- **Botões**: FWD/ BACK/ LEFT/ RIGHT/ STOP/ BEEP chamam `Send(...)`
- **ClockKeepAlive.Timer** → `if BluetoothClient1.IsConnected then Send("STATUS?")`
- **Joystick**:
  - `Drag` → calcula direção e envia 1 comando a cada 100 ms (10 Hz)
  - `TouchUp` → `Send("STOP")`
