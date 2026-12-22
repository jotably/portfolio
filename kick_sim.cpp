// kick_sim.cpp
// Simulates what an MPU-6050 inside a plush toy would report, then runs a kick
// detector on it. Prints CSV, so the output can be graphed anywhere.
//
//   Build:   g++ -std=c++17 -O2 kick_sim.cpp -o kick_sim
//   Run:     ./kick_sim > kick.csv
//   Compare: ./kick_sim --no-sustain     (the bump now counts as a kick)
//            ./kick_sim --no-direction   (the wriggle now counts as a kick)
//
// On an ESP32, save this as kick_sim.ino and open the Arduino Serial Plotter.
//
// The motions and thresholds are made-up but realistic values. Swap in your own
// thresholds, or replace simulate() with real readings, and the rest still works.

#ifdef ARDUINO
#include <Arduino.h>
#else
#include <cstdio>
#include <cstring>
#endif
#include <cmath>
#include <random>

// ---------- settings ----------
const int   RATE_HZ      = 100;    // samples per second
const float SECONDS      = 10.0f;
const float START_DPS    = 40.0f;  // rotation that starts a decision
const int   WINDOW       = 35;     // samples to watch before deciding (350 ms)
const int   MIN_ACTIVE   = 15;     // sustain check: samples that must stay over START_DPS
const float DEADBAND_DPS = 15.0f;  // ignore sign changes smaller than this
const int   MAX_FLIPS    = 1;      // direction check: out and back is one flip
const int   CALM         = 15;     // quiet samples needed before listening again

bool useSustain = true, useDirection = true;

struct Sample { float t, accel, gyro; };   // seconds, g, degrees per second

// ---------- 1. fake sensor ----------
std::mt19937 rng(7);                       // fixed seed: same graph every run

float noise(float size) {                  // bell-curve noise (Box-Muller)
  float u = (rng() + 1.0f) / 4294967297.0f, v = rng() / 4294967296.0f;
  return size * std::sqrt(-2.0f * std::log(u)) * std::cos(6.2831853f * v);
}

// Half a sine wave: smooth start, peak, smooth stop.
float bump(float t, float start, float length, float height) {
  float x = (t - start) / length;
  return (x < 0 || x > 1) ? 0 : height * std::sin(3.1415927f * x);
}

float kick(float t, float start, float strength) {      // fast out, slower back
  return bump(t, start, 0.24f, strength) + bump(t, start + 0.24f, 0.42f, -0.5f * strength);
}

Sample simulate(int i) {
  float t = float(i) / RATE_HZ;
  float motion = 0;
  if (t > 1.4f && t < 3.2f)                             // wriggle: back and forth
    motion += 78.0f * std::sin(6.2831853f * 4.0f * (t - 1.4f)) * bump(t, 1.2f, 2.2f, 1.0f);
  motion += kick(t, 4.3f, 185);
  motion += bump(t, 6.4f, 0.06f, 165);                  // someone bumps the frame
  motion += kick(t, 8.1f, 150);

  float drift = 3.0f + 0.5f * t;                        // gyros never read exactly zero
  Sample s;
  s.t     = t;
  s.gyro  = motion + drift + noise(2.2f);
  s.accel = 1.0f + 0.0042f * motion + noise(0.012f);    // gravity is always there: 1 g
  return s;
}

// ---------- 2. detector ----------
enum Result { NOTHING, KICK, TOO_SHORT, WRONG_DIRECTION };

struct Detector {
  float bias = 0, gravity = 1;             // what "still" currently looks like
  float rate = 0, linear = 0;              // cleaned-up signals
  int   watching = 0, active = 0, flips = 0, quiet = CALM, lastSign = 0;

  Result update(const Sample& s) {
    rate   = s.gyro - bias;                // remove gyro drift
    linear = s.accel - gravity;            // remove gravity
    bool moving = std::fabs(rate) > START_DPS;

    // Re-learn "still" only while nothing is happening.
    if (std::fabs(rate) < DEADBAND_DPS) { bias += 0.03f * rate; gravity += 0.03f * linear; }

    if (!watching) {
      bool ready = quiet >= CALM;
      quiet = std::fabs(rate) < DEADBAND_DPS ? quiet + 1 : (moving ? 0 : quiet);
      if (!(moving && ready)) return NOTHING;
      watching = WINDOW; active = flips = lastSign = 0;
    }

    if (moving) active++;
    if (std::fabs(rate) > DEADBAND_DPS) {
      int sign = rate > 0 ? 1 : -1;
      if (lastSign && sign != lastSign) flips++;
      lastSign = sign;
    }
    if (--watching) return NOTHING;        // keep watching until the window is full

    quiet = 0;
    if (useSustain   && active < MIN_ACTIVE) return TOO_SHORT;
    if (useDirection && flips  > MAX_FLIPS)  return WRONG_DIRECTION;
    return KICK;
  }
};

// ---------- 3. output ----------
#ifdef ARDUINO
Detector detector;
int n = 0;
void setup() { Serial.begin(115200); }
void loop() {
  Result r = detector.update(simulate(n));
  Serial.print("rotation:");   Serial.print(detector.rate);
  Serial.print(",threshold:"); Serial.print(START_DPS);
  Serial.print(",kick:");      Serial.println(r == KICK ? 200 : 0);
  if (++n >= SECONDS * RATE_HZ) { n = 0; detector = Detector(); }
  delay(1000 / RATE_HZ);
}
#else
int main(int argc, char** argv) {
  for (int i = 1; i < argc; i++) {
    if (!std::strcmp(argv[i], "--no-sustain"))   useSustain = false;
    if (!std::strcmp(argv[i], "--no-direction")) useDirection = false;
  }
  const char* names[] = {"", "kick", "too_short", "wrong_direction"};
  Detector detector;
  std::printf("time_s,accel_g,gyro_dps,rotation_dps,active,flips,result\n");
  for (int i = 0; i < int(SECONDS * RATE_HZ); i++) {
    Sample s = simulate(i);
    Result r = detector.update(s);
    std::printf("%.2f,%.3f,%.1f,%.1f,%d,%d,%s\n", s.t, s.accel, s.gyro,
                detector.rate, detector.active, detector.flips, names[r]);
  }
}
#endif
