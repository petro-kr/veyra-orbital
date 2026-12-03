/**
 * Procedural Earth seen from low orbit at the moment of an orbital sunrise.
 *
 * Everything is computed per pixel: no textures, no copyrighted imagery.
 * One analytic ray–sphere intersection gives the planet; 3D value noise
 * gives continents, city lights and clouds; an exponential shell gives the
 * atmosphere and the sun that is about to clear the limb.
 *
 * Units are Earth radii. The camera sits above the planet and looks at the
 * horizon, so most of the frame is sky (cheap) and only the lower part pays
 * for the noise.
 */

export const EARTH_VERTEX_SHADER = /* glsl */ `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const EARTH_FRAGMENT_SHADER = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;     // seconds, drives the slow drift of the planet and clouds
uniform float u_dawn;     // 0 → 1, the sunrise intro
uniform float u_scroll;   // 0 → 1, hero scroll progress: the planet rises into frame
uniform float u_horizon;  // where the horizon sits, in screen-space y (-1 bottom … 1 top)

// Palette, linear-ish values tuned to the design tokens (void, ion, solar, bone).
const vec3 SPACE   = vec3(0.008, 0.012, 0.022);
const vec3 OCEAN   = vec3(0.010, 0.030, 0.060);
const vec3 LAND    = vec3(0.090, 0.080, 0.062);
const vec3 CLOUD   = vec3(0.780, 0.790, 0.800);
const vec3 ION     = vec3(0.300, 0.520, 0.950);
const vec3 SOLAR   = vec3(1.000, 0.560, 0.260);
const vec3 SUN     = vec3(1.000, 0.880, 0.720);
const vec3 CITY    = vec3(1.000, 0.640, 0.330);

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x),
        mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y),
    mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x),
        mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y),
    u.z);
}

float fbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amp * noise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 4.1);
    amp *= 0.5;
  }
  return sum;
}

mat3 rotY(float a) {
  float c = cos(a), s = sin(a);
  return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
}

mat3 rotX(float a) {
  float c = cos(a), s = sin(a);
  return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c);
}

vec3 tonemap(vec3 x) {
  // ACES fitted curve: keeps the sun hot without clipping the night side to black.
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / u_resolution.y;
  float aspect = u_resolution.x / u_resolution.y;

  // Camera: ~1 000 km up, so the limb curves visibly across a wide frame.
  float altitude = 0.16;
  vec3 ro = vec3(0.0, 1.0 + altitude, 0.0);
  float dip = acos(1.0 / (1.0 + altitude));          // angle from level to the horizon
  float fov = 0.55;                                   // tan(half vertical fov)
  // Pitch so the horizon lands on u_horizon; scrolling tips the camera down.
  float pitch = -dip - atan(u_horizon * fov) - u_scroll * 0.22;
  vec3 forward = vec3(0.0, sin(pitch), -cos(pitch));
  vec3 right = vec3(1.0, 0.0, 0.0);
  vec3 up = cross(right, forward);
  vec3 rd = normalize(forward + (uv.x * right + uv.y * up) * fov);

  // Sun sits just beyond the far limb, a little to the right; the intro lifts it.
  // Elevation is measured from level; the horizon is at -dip, so a negative lift
  // keeps the disc just below the limb while its glow spills over.
  float sunLift = mix(-0.09, -0.012, u_dawn);
  float elevation = -dip + sunLift;
  float azimuth = 0.10 + 0.12 * min(aspect, 2.0);
  vec3 sunDir = vec3(sin(azimuth) * cos(elevation), sin(elevation), -cos(azimuth) * cos(elevation));

  float b = dot(ro, rd);
  float c = dot(ro, ro) - 1.0;
  float disc = b * b - c;
  float mu = dot(rd, sunDir);

  vec3 col = SPACE;

  // Closest approach of the ray to the planet centre: drives the atmosphere shell.
  float tClosest = max(-b, 0.0);
  float impact = length(ro + rd * tClosest);
  float limbAlt = impact - 1.0;

  if (disc > 0.0 && -b - sqrt(disc) > 0.0) {
    // ---------- Planet surface ----------
    float t = -b - sqrt(disc);
    vec3 p = ro + rd * t;
    vec3 n = normalize(p);
    vec3 q = rotY(u_time * 0.0045) * rotX(0.35) * n;

    float continents = fbm(q * 2.1);
    float land = smoothstep(0.50, 0.53, continents);
    float relief = fbm(q * 14.0);

    // Clouds drift a touch faster than the ground, with a domain warp for swirl.
    vec3 cq = rotY(u_time * 0.0065) * rotX(0.35) * n;
    float warp = fbm(cq * 3.0);
    float cloudField = fbm(cq * 4.5 + warp * 1.4);
    float clouds = smoothstep(0.50, 0.72, cloudField);

    float ndl = dot(n, sunDir);
    float day = smoothstep(-0.06, 0.20, ndl);
    float twilight = smoothstep(-0.20, 0.0, ndl) * (1.0 - smoothstep(0.0, 0.22, ndl));

    vec3 ground = mix(OCEAN, LAND * (0.7 + 0.6 * relief), land);
    vec3 dayCol = mix(ground, CLOUD, clouds * 0.85) * (0.2 + 1.6 * max(ndl, 0.0));
    // Ocean glint toward the sun.
    vec3 h = normalize(sunDir - rd);
    dayCol += SUN * pow(max(dot(n, h), 0.0), 60.0) * (1.0 - land) * (1.0 - clouds) * 0.8 * day;

    // City lights: clusters on land, thinned by high-frequency noise, hidden by cloud.
    // Population follows a coarse field (coasts and valleys), lights are fine grains inside it.
    float population = smoothstep(0.46, 0.64, fbm(q * 5.0 + 11.0)) * smoothstep(0.5, 0.6, relief);
    float grains = noise(q * 420.0) * noise(q * 1100.0 + 3.1);
    float cityMask = land * population * smoothstep(0.28, 0.6, grains);
    vec3 nightCol = OCEAN * 0.10 + CITY * cityMask * 1.1 * (1.0 - clouds * 0.9);
    nightCol += CLOUD * clouds * 0.012;

    col = mix(nightCol, dayCol, day);
    col += SOLAR * twilight * 0.08 * (0.3 + clouds);

    // Atmospheric rim seen against the surface.
    float rim = pow(1.0 - max(dot(n, -rd), 0.0), 10.0);
    vec3 rimCol = mix(ION, SOLAR, smoothstep(0.2, 1.0, mu));
    col = mix(col, rimCol * (0.04 + 1.2 * smoothstep(-0.15, 0.25, ndl)), rim * 0.85);
  } else {
    // ---------- Sky ----------
    // Stars, sparse and faint, fading out near the limb glow.
    vec2 sp = vec2(atan(rd.x, -rd.z), rd.y) * 260.0;
    vec2 cell = floor(sp);
    float star = hash12(cell);
    vec2 offset = fract(sp) - 0.5 - (vec2(hash12(cell + 7.1), hash12(cell + 3.3)) - 0.5) * 0.6;
    float starCore = smoothstep(0.09, 0.0, length(offset));
    float starOn = step(0.985, star) * (0.3 + 0.7 * hash12(cell + 1.9));
    col += vec3(0.85, 0.88, 1.0) * starCore * starOn * smoothstep(0.02, 0.18, limbAlt) * 0.55;
  }

  // ---------- Atmosphere shell above the limb ----------
  vec3 limbPoint = normalize(ro + rd * tClosest);
  float limbLit = smoothstep(-0.35, 0.25, dot(limbPoint, sunDir));
  float shell = exp(-max(limbAlt, 0.0) / 0.018) * step(-0.002, limbAlt);
  float haze = exp(-max(limbAlt, 0.0) / 0.09) * step(-0.002, limbAlt);
  vec3 airCol = mix(ION, SOLAR, pow(max(mu, 0.0), 6.0));
  col += airCol * (shell * 1.1 + haze * 0.05) * (0.06 + limbLit * 1.4);

  // ---------- The sun, about to clear the limb ----------
  float occluded = smoothstep(-0.004, 0.006, limbAlt);   // hidden behind the planet
  float sunCore = pow(max(mu, 0.0), 2400.0) * 8.0;
  float sunHalo = pow(max(mu, 0.0), 160.0) * 0.55 + pow(max(mu, 0.0), 24.0) * 0.05;
  // A thin horizontal streak where light grazes the atmosphere.
  float streak = exp(-abs(limbAlt) / 0.004) * pow(max(mu, 0.0), 30.0) * 1.8;
  col += SUN * (sunCore * occluded + sunHalo * (0.12 + 0.88 * occluded) + streak) * u_dawn;

  // Global dawn fade and a gentle vignette.
  col *= mix(0.15, 1.0, smoothstep(0.0, 0.6, u_dawn));
  vec2 vuv = gl_FragCoord.xy / u_resolution;
  col *= mix(0.55, 1.0, smoothstep(1.25, 0.35, length((vuv - vec2(0.5, 0.55)) * vec2(1.0, 1.25))));

  col = tonemap(col * 1.15);
  col = pow(col, vec3(1.0 / 2.2));
  // Dither: hides banding in the long dark gradients.
  col += (hash12(gl_FragCoord.xy + fract(u_time) * 61.0) - 0.5) / 255.0;

  gl_FragColor = vec4(col, 1.0);
}
`;
