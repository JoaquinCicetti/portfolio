export const BACKDROP_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 1.0, 1.0);
  }
`

export const BACKDROP_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uAspect;
  uniform vec3 uTint;
  uniform vec3 uPaper;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float bottom = mix(hash(cell), hash(cell + vec2(1.0, 0.0)), u.x);
    float top = mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), u.x);
    return mix(bottom, top, u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int octave = 0; octave < 4; octave++) {
      value += amplitude * noise(p);
      p = p * 2.03 + 11.7;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float drift = uTime * 0.035;
    vec2 flow = p * 1.3 + vec2(0.0, uScroll * 2.2);
    float warp = fbm(flow * 1.6 - drift);
    float clouds = fbm(flow + vec2(drift, -drift * 0.6) + warp * 0.8);
    float mist = smoothstep(0.3, 0.8, clouds);

    vec2 lamp = p - vec2(0.28 * uAspect, 0.0);
    float glow = smoothstep(0.95, 0.0, length(lamp));
    float vignette = smoothstep(1.25, 0.25, length(p));

    vec3 color = uPaper;
    color += uTint * mist * 0.085 * vignette;
    color += uTint * glow * glow * 0.1;
    color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`
