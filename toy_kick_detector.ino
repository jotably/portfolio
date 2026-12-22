#include <Wire.h>
#include "MPU6050.h"
#include <ESP32Servo.h>
#include <math.h>

MPU6050 mpu;
Servo myservo;

// --------------------------------------------------
// BASELINES
// --------------------------------------------------
float grav[3] = {0, 0, 0};
float bgx = 0, bgy = 0, bgz = 0;

// --------------------------------------------------
// KICK STATE
// --------------------------------------------------
int kickCount = 0;

bool kickActive = false;
bool servoMoving = false;

unsigned long kickTime = 0;
unsigned long lastKickTime = 0;

// --------------------------------------------------
// TIMING
// --------------------------------------------------

// long cooldown so oscillation after a kick
// is completely ignored
unsigned long cooldown = 2500;

// recalibration stillness timing
unsigned long stillStart = 0;
unsigned long stillNeeded = 1200;

// --------------------------------------------------
// SERVO SETTINGS
// --------------------------------------------------
int servoLeft  = 45;
int servoRight = 135;
int servoCenter = 90;

int servoSweeps = 1;
int currentSweep = 0;

unsigned long servoInterval = 120;
unsigned long lastServoMove = 0;

bool servoSide = false;

// --------------------------------------------------
// SENSITIVITY
// LESS SENSITIVE NOW
// --------------------------------------------------
float kickThreshold       = 0.35;
float impulseThreshold    = 0.025;

float minGyroMag          = 18.0;
float maxGyroMag          = 250.0;

float minMotion           = 0.32;

float horizRejectRatio    = 1.8;

float stillThreshold      = 0.09;

// --------------------------------------------------
// FILTER BUFFERS
// --------------------------------------------------
const int BUF = 12;

float motionBuf[BUF] = {0};
int motionIdx = 0;

float gyroBuf[BUF] = {0};
int gyroIdx = 0;

float signBuf[BUF] = {0};
int signIdx = 0;

float lastScore = 0;

// --------------------------------------------------
// HELPERS
// --------------------------------------------------
float variance(float* buf, int n) {

  float sum = 0;
  float sumSq = 0;

  for (int i = 0; i < n; i++) {
    sum += buf[i];
    sumSq += buf[i] * buf[i];
  }

  float mean = sum / n;

  return (sumSq / n) - (mean * mean);
}

// --------------------------------------------------
// SERVO MOTION
// --------------------------------------------------
void startServoMotion(int confidence) {

  // stronger kicks = more sweeps + faster

  if (confidence > 80) {
    servoSweeps = 5;
    servoInterval = 55;
  }

  else if (confidence > 65) {
    servoSweeps = 4;
    servoInterval = 75;
  }

  else if (confidence > 50) {
    servoSweeps = 3;
    servoInterval = 95;
  }

  else {
    servoSweeps = 2;
    servoInterval = 120;
  }

  currentSweep = 0;
  servoMoving = true;
  servoSide = false;

  myservo.write(servoLeft);
}

// --------------------------------------------------
// UPDATE SERVO
// --------------------------------------------------
void updateServo() {

  if (!servoMoving) return;

  unsigned long now = millis();

  if (now - lastServoMove < servoInterval) return;

  lastServoMove = now;

  if (servoSide) {
    myservo.write(servoLeft);
  } else {
    myservo.write(servoRight);
  }

  servoSide = !servoSide;

  currentSweep++;

  if (currentSweep >= servoSweeps * 2) {

    servoMoving = false;

    myservo.write(servoCenter);
  }
}

// --------------------------------------------------
// CALIBRATION
// --------------------------------------------------
void captureBaseline(int samples) {

  float sx = 0;
  float sy = 0;
  float sz = 0;

  float sgx = 0;
  float sgy = 0;
  float sgz = 0;

  for (int i = 0; i < samples; i++) {

    int16_t ax, ay, az;
    int16_t gx, gy, gz;

    mpu.getAcceleration(&ax, &ay, &az);
    mpu.getRotation(&gx, &gy, &gz);

    sx += ax / 8192.0;
    sy += ay / 8192.0;
    sz += az / 8192.0;

    sgx += gx / 65.5;
    sgy += gy / 65.5;
    sgz += gz / 65.5;

    delay(6);
  }

  grav[0] = sx / samples;
  grav[1] = sy / samples;
  grav[2] = sz / samples;

  bgx = sgx / samples;
  bgy = sgy / samples;
  bgz = sgz / samples;
}

// --------------------------------------------------
// SIGN CHANGE DETECTION
// Oscillation creates many flips
// Real kick stays mostly one direction
// --------------------------------------------------
int countSignChanges() {

  int changes = 0;

  for (int i = 1; i < BUF; i++) {

    if (signBuf[i] != 0 && signBuf[i - 1] != 0) {

      if ((signBuf[i] > 0) != (signBuf[i - 1] > 0)) {
        changes++;
      }
    }
  }

  return changes;
}

// --------------------------------------------------
// SETUP
// --------------------------------------------------
void setup() {

  Serial.begin(115200);

  delay(1000);

  Wire.begin(21, 22);

  mpu.initialize();

  if (!mpu.testConnection()) {

    Serial.println("MPU6050 FAILED");

    while (1);
  }

  mpu.setFullScaleGyroRange(MPU6050_GYRO_FS_500);
  mpu.setFullScaleAccelRange(MPU6050_ACCEL_FS_4);

  myservo.setPeriodHertz(50);
  myservo.attach(13, 500, 2400);

  myservo.write(servoCenter);

  Serial.println("--------------------------------");
  Serial.println("Calibrating toy...");
  Serial.println("Keep toy still");
  Serial.println("--------------------------------");

  captureBaseline(100);

  Serial.println("READY FOR BABY KICKS");
  Serial.println("--------------------------------");
}

// --------------------------------------------------
// LOOP
// --------------------------------------------------
void loop() {

  updateServo();

  int16_t ax, ay, az;
  int16_t gx, gy, gz;

  mpu.getAcceleration(&ax, &ay, &az);
  mpu.getRotation(&gx, &gy, &gz);

  // --------------------------------------------------
  // NORMALIZED VALUES
  // --------------------------------------------------
  float fax = ax / 8192.0;
  float fay = ay / 8192.0;
  float faz = az / 8192.0;

  float fgx = (gx / 65.5) - bgx;
  float fgy = (gy / 65.5) - bgy;
  float fgz = (gz / 65.5) - bgz;

  // --------------------------------------------------
  // MOTION RELATIVE TO REST
  // --------------------------------------------------
  float dx = fax - grav[0];
  float dy = fay - grav[1];
  float dz = faz - grav[2];

  // linear kick motion
  float linearMotion = sqrt(dx*dx + dy*dy + dz*dz);

  // rotational motion
  float gyroMag = sqrt(fgx*fgx + fgy*fgy + fgz*fgz);

  // reject sideways swinging
  float horizMotion = sqrt(dx*dx + dy*dy);

  // --------------------------------------------------
  // FILTER BUFFERS
  // --------------------------------------------------
  motionBuf[motionIdx] = linearMotion;
  motionIdx = (motionIdx + 1) % BUF;

  gyroBuf[gyroIdx] = gyroMag;
  gyroIdx = (gyroIdx + 1) % BUF;

  signBuf[signIdx] = dx;
  signIdx = (signIdx + 1) % BUF;

  int signChanges = countSignChanges();

  // --------------------------------------------------
  // SCORE
  // --------------------------------------------------
  float score = linearMotion + (gyroMag / 80.0);

  float impulse = score - lastScore;

  lastScore = score;

  // --------------------------------------------------
  // STILLNESS RECALIBRATION
  // --------------------------------------------------
  unsigned long now = millis();

  bool still =
      linearMotion < stillThreshold &&
      gyroMag < 4.0;

  if (still) {

    if (stillStart == 0) {
      stillStart = now;
    }

    if (now - stillStart > stillNeeded) {

      grav[0] = 0.995 * grav[0] + 0.005 * fax;
      grav[1] = 0.995 * grav[1] + 0.005 * fay;
      grav[2] = 0.995 * grav[2] + 0.005 * faz;

      bgx = 0.995 * bgx + 0.005 * (gx / 65.5);
      bgy = 0.995 * bgy + 0.005 * (gy / 65.5);
      bgz = 0.995 * bgz + 0.005 * (gz / 65.5);
    }
  }

  else {
    stillStart = 0;
  }

  // --------------------------------------------------
  // COOLDOWN
  // ignores oscillation after kick
  // --------------------------------------------------
  if (now - lastKickTime < cooldown) {

    delay(5);
    return;
  }

  // --------------------------------------------------
  // KICK DETECTION
  // --------------------------------------------------
  bool strongLinearKick =
      linearMotion > minMotion;

  bool realRotation =
      gyroMag > minGyroMag &&
      gyroMag < maxGyroMag;

  bool notSwingingSideways =
      horizMotion < (linearMotion * horizRejectRatio);

  bool notOscillating =
      signChanges <= 3;

  bool enoughImpulse =
      impulse > impulseThreshold;

  bool isKick =
      strongLinearKick &&
      realRotation &&
      notSwingingSideways &&
      notOscillating &&
      enoughImpulse &&
      score > kickThreshold;

  // --------------------------------------------------
  // OUTPUT
  // --------------------------------------------------
  if (isKick) {

    kickCount++;

    lastKickTime = now;

    int confidence = constrain(score * 35, 0, 100);

    Serial.print("KICK DETECTED  |  ");
    Serial.print(confidence);
    Serial.println("%");

    startServoMotion(confidence);
  }

  delay(2);
}