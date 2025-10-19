// ESP32 BLE — DEMO (para PWA). Competição: use HC-06 + APK.
#include <BLEDevice.h>
#include <BLEUtils.h>
#include <BLEServer.h>

#define SERVICE_UUID        "0000ffe0-0000-1000-8000-00805f9b34fb"
#define CHARACTERISTIC_UUID "0000ffe1-0000-1000-8000-00805f9b34fb"

BLECharacteristic *pChr;
String buf;

class RxCallback: public BLECharacteristicCallbacks{
  void onWrite(BLECharacteristic *c) override {
    std::string v = c->getValue();
    for(char ch: v){
      if(ch=='\n'){ Serial.println(buf); buf=""; } // eco no Serial (debug)
      else if(ch!='\r'){ buf+=ch; }
    }
  }
};

void setup(){
  Serial.begin(115200);
  BLEDevice::init("RoboCtrl-ESP32");
  BLEServer *srv = BLEDevice::createServer();
  BLEService *svc = srv->createService(SERVICE_UUID);
  pChr = svc->createCharacteristic(CHARACTERISTIC_UUID, BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_WRITE | BLECharacteristic::PROPERTY_NOTIFY);
  pChr->setCallbacks(new RxCallback());
  svc->start();
  srv->getAdvertising()->addServiceUUID(SERVICE_UUID);
  srv->getAdvertising()->start();
}

void loop(){ delay(20); }
