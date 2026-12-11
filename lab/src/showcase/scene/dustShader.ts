export const DUST_VERTEX = /* glsl */ `
  uniform float uShift;
  uniform float uHeight;
  uniform float uScale;
  attribute float aSize;
  varying float vFade;

  void main() {
    vec3 drifted = position;
    drifted.y = mod(position.y + uShift * aSize, uHeight) - uHeight * 0.5;
    vec4 viewPosition = modelViewMatrix * vec4(drifted, 1.0);
    float depth = -viewPosition.z;
    gl_PointSize = aSize * uScale * 0.035 / depth;
    float edge = abs(drifted.y) / (uHeight * 0.5);
    vFade = (1.0 - smoothstep(0.6, 1.0, edge)) * smoothstep(1.0, 4.0, depth);
    gl_Position = projectionMatrix * viewPosition;
  }
`

export const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 uTint;
  varying float vFade;

  void main() {
    float distanceToCentre = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.0, distanceToCentre);
    vec3 color = mix(vec3(1.0), uTint, 0.6);
    gl_FragColor = vec4(color, disc * vFade * 0.5);
    #include <colorspace_fragment>
  }
`
