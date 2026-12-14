export const FIRE_VERTEX = `attribute vec2 v;
void main() {
  gl_Position = vec4(v, 0.0, 1.0);
}`

export const FIRE_FRAGMENT = `precision highp float;
uniform vec2 R;
uniform float t;

float h(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float n(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y);
}

float fb(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * n(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

float F(vec2 u) {
  vec2 p = (u - 0.5) * vec2(R.x / R.y, 1.0);
  return length(p) + (fb(p * 5.0) - 0.5) * 0.42 + (fb(p * 17.0) - 0.5) * 0.08;
}

// Adds a layer on top of the colour built so far. Colour is premultiplied.
void over(vec3 c, float a, inout vec3 rgb, inout float al) {
  rgb = c * a + rgb * (1.0 - a);
  al = a + al * (1.0 - a);
}

void main() {
  vec2 u = gl_FragCoord.xy / R;
  vec2 p = u * vec2(R.x / R.y, 1.0);

  float far = length(vec2(R.x / R.y, 1.0)) * 0.5 + 0.4;
  float r = 0.012 + pow(clamp((t - 1.6) / 6.4, 0.0, 1.0), 1.7) * (far + 0.3);
  float o = F(vec2(0.5));
  float gr = mix(0.25, 1.0, clamp((t - 1.6) / 2.5, 0.0, 1.0));
  float d = (F(u) - o - r) / gr; // below 0 is burned, above 0 is not yet burned

  vec3 rgb = vec3(0.0);
  float al = 0.0;

  // Burned area becomes the page colour, hiding the text and painting.
  float burned = 1.0 - smoothstep(-0.004, 0.004, d);
  over(vec3(0.051, 0.043, 0.043), burned, rgb, al);

  // Scorched paper just ahead of the front.
  float scorch = (1.0 - smoothstep(0.04, 0.17, d)) * (1.0 - burned);
  over(vec3(0.24, 0.12, 0.06), scorch * 0.45, rgb, al);

  // Charcoal rim at the front.
  float charAmt = (1.0 - smoothstep(0.012, 0.065, d)) * 0.9 * (1.0 - burned);
  vec3 charCol = vec3(0.09, 0.045, 0.025) + 0.08 * fb(p * 30.0);
  over(charCol, charAmt, rgb, al);

  // Glowing ember edge.
  float ember = (1.0 - smoothstep(0.0, 0.018, d)) * (0.5 + fb(p * 25.0 + t * 3.0));
    over(vec3(1.0, 0.42, 0.06), clamp(ember, 0.0, 1.0) * 0.9 * (1.0 - burned), rgb, al);

  // Flames that lick upward from the front.
  vec2 w = vec2(fb(p * 4.0 + vec2(0.0, -t * 1.7)), fb(p * 4.0 + vec2(5.0, -t * 2.1))) - 0.5;

  float near = 0.0;
  for (int i = 0; i < 5; i++) {
    float k = float(i) * 0.035;
    near += exp(-abs(F(u - vec2(0.0, k * gr) + w * 0.13 * gr) - o - r) * 28.0 / gr) * (1.0 - float(i) * 0.17);
  }

  float tongue = fb(vec2(p.x * 7.0, p.y * 3.0 - t * 3.2) + w * 3.0);
  float fire = clamp(near * 0.55 * smoothstep(0.34, 0.72, tongue) * 1.7, 0.0, 1.0)
    * smoothstep(1.5, 1.9, t) * (1.0 - smoothstep(7.6, 9.0, t));

  vec3 fc = mix(vec3(0.75, 0.1, 0.01), vec3(1.0, 0.5, 0.05), smoothstep(0.15, 0.55, fire));
  fc = mix(fc, vec3(1.0, 0.9, 0.6), smoothstep(0.65, 1.0, fire));
  over(fc, clamp(fire * 1.15, 0.0, 1.0), rgb, al);

  // Grey smoke drifting off the front.
  float sm = smoothstep(0.45, 0.85, fb(p * 3.0 + w * 2.0 + vec2(0.0, -t * 0.8)))
    * exp(-abs(d) * 7.0) * 0.4 * smoothstep(2.0, 3.0, t) * (1.0 - smoothstep(8.0, 9.0, t));
  over(vec3(0.6, 0.58, 0.56), sm, rgb, al);

  gl_FragColor = vec4(rgb, al);
}`