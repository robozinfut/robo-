// ================= RoboCtrl — Arduino + HC-06 (universal TB6612/L298N) =================
// Escolha UMA ponte H:
#define DRIVER_TB6612
// #define DRIVER_L298N

// ---------- PINAGEM (ajuste se quiser) ----------
#ifdef DRIVER_TB6612
  #define AIN1 5
  #define AIN2 6
  #define PWMA 9
  #define BIN1 10
  #define BIN2 11
  #define PWMB 3
  #define STBY 4
#else // L298N
  #define IN1 5
  #define IN2 6
  #define ENA 9
  #define IN3 10
  #define IN4 11
  #define ENB 3
#endif
// -----------------------------------------------

static String buf;
static unsigned long lastCmd = 0;
const unsigned long TIMEOUT_MS = 1000;
int curA = 0, curB = 0;          // PWM atual para rampa
const int RAMP_STEP = 12;        // passo de rampa (↑/↓ suave)

// Map 0..100 → 0..255
int pct2pwm(int p){ p = constrain(p,0,100); return map(p,0,100,0,255); }

// Saída de motores
#ifdef DRIVER_TB6612
void rawA(int pwm){ int s=abs(pwm); if(pwm>=0){digitalWrite(AIN1,HIGH); digitalWrite(AIN2,LOW);} else {digitalWrite(AIN1,LOW); digitalWrite(AIN2,HIGH);} analogWrite(PWMA,s); }
void rawB(int pwm){ int s=abs(pwm); if(pwm>=0){digitalWrite(BIN1,HIGH); digitalWrite(BIN2,LOW);} else {digitalWrite(BIN1,LOW); digitalWrite(BIN2,HIGH);} analogWrite(PWMB,s); }
void stopAll(){ analogWrite(PWMA,0); analogWrite(PWMB,0); }
#else
void rawA(int pwm){ int s=abs(pwm); if(pwm>=0){digitalWrite(IN1,HIGH); digitalWrite(IN2,LOW);} else {digitalWrite(IN1,LOW); digitalWrite(IN2,HIGH);} analogWrite(ENA,s); }
void rawB(int pwm){ int s=abs(pwm); if(pwm>=0){digitalWrite(IN3,HIGH); digitalWrite(IN4,LOW);} else {digitalWrite(IN3,LOW); digitalWrite(IN4,HIGH);} analogWrite(ENB,s); }
void stopAll(){ analogWrite(ENA,0); analogWrite(ENB,0); }
#endif

// Rampa suave até destino
void driveTo(int aTarget, int bTarget){
  if (curA < aTarget) curA = min(curA + RAMP_STEP, aTarget);
  else if (curA > aTarget) curA = max(curA - RAMP_STEP, aTarget);
  if (curB < bTarget) curB = min(curB + RAMP_STEP, bTarget);
  else if (curB > bTarget) curB = max(curB - RAMP_STEP, bTarget);
  rawA(curA); rawB(curB);
}

void handleLine(String s){
  s.trim();
  s.toUpperCase();
  lastCmd = millis();

  if (s.startsWith("MOVE:FWD:")) {
    int v = pct2pwm(s.substring(9).toInt());
    driveTo( v,  v); Serial.println("OK");
  } else if (s.startsWith("MOVE:BACK:")) {
    int v = pct2pwm(s.substring(10).toInt());
    driveTo(-v,-v); Serial.println("OK");
  } else if (s.startsWith("TURN:LEFT:")) {
    int v = pct2pwm(s.substring(10).toInt());
    driveTo(-v, v); Serial.println("OK");
  } else if (s.startsWith("TURN:RIGHT:")) {
    int v = pct2pwm(s.substring(11).toInt());
    driveTo( v,-v); Serial.println("OK");
  } else if (s == "STOP") {
    driveTo(0,0); Serial.println("OK");
  } else if (s == "SOUND:1") {
    // tone(8, 1000, 120); // opcional
    Serial.println("OK");
  } else if (s == "STATUS?") {
    Serial.println("STATUS:BATT:--");
  } else {
    Serial.println("ERR:CMD");
  }
}

void setup(){
#ifdef DRIVER_TB6612
  pinMode(AIN1,OUTPUT); pinMode(AIN2,OUTPUT); pinMode(PWMA,OUTPUT);
  pinMode(BIN1,OUTPUT); pinMode(BIN2,OUTPUT); pinMode(PWMB,OUTPUT);
  pinMode(STBY,OUTPUT); digitalWrite(STBY,HIGH);
#else
  pinMode(IN1,OUTPUT); pinMode(IN2,OUTPUT); pinMode(ENA,OUTPUT);
  pinMode(IN3,OUTPUT); pinMode(IN4,OUTPUT); pinMode(ENB,OUTPUT);
#endif
  Serial.begin(9600);        // HC-06 default
  stopAll();
}

void loop(){
  while(Serial.available()){
    char c = Serial.read();
    if (c == '\n'){ handleLine(buf); buf=""; }
    else if (c != '\r'){ buf += c; }
  }
  if (millis() - lastCmd > TIMEOUT_MS){ curA = curB = 0; stopAll(); }
}
