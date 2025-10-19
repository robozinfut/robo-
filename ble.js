// BLE helper: UART-like (FFE0/FFE1). Ajuste UUIDs se seu firmware usar outros.
const BLE = (() => {
  const CFG = {
    SERVICE_UUID: '0000ffe0-0000-1000-8000-00805f9b34fb',
    TX_UUID:      '0000ffe1-0000-1000-8000-00805f9b34fb', // write
    RX_UUID:      '0000ffe1-0000-1000-8000-00805f9b34fb'  // notify (separe se necessário)
  };
  let device=null, gatt=null, chTx=null, chRx=null;

  async function connect(onRx){
    device = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [CFG.SERVICE_UUID]
    });
    gatt = await device.gatt.connect();
    const svc = await gatt.getPrimaryService(CFG.SERVICE_UUID);
    chTx = await svc.getCharacteristic(CFG.TX_UUID);
    try{
      chRx = await svc.getCharacteristic(CFG.RX_UUID);
      await chRx.startNotifications();
      chRx.addEventListener('characteristicvaluechanged', e=>{
        const t = new TextDecoder().decode(e.target.value);
        onRx && onRx(t);
      });
    }catch{ chRx=null; }
    return device;
  }
  async function writeLine(t){
    if(!chTx) throw new Error('Não conectado');
    const data = new TextEncoder().encode(t + '\n');
    await chTx.writeValue(data);
  }
  function isConnected(){ return !!(gatt && gatt.connected); }
  async function disconnect(){ if(gatt?.connected) gatt.disconnect(); }

  return { connect, writeLine, disconnect, isConnected, get device(){return device;} };
})();
