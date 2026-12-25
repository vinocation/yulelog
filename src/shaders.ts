// Cinema-grade GLSL shaders for Yulelog's 90,000-needle living pine tree

export const foliageVert = /* glsl */ `
  attribute float aHeight;
  attribute float aRadial;
  attribute float aSize;
  attribute float aPhase;
  attribute float aTip;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uPulse;
  uniform vec3 uColBottom;
  uniform vec3 uColMid;
  uniform vec3 uColTop;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float sway = sin(uTime * 0.85 + aPhase + aHeight * 3.5) * 0.011 * aRadial;
    pos.x += sway;
    pos.z += cos(uTime * 0.75 + aPhase) * 0.009 * aRadial;

    // Opening spiral bottom-to-top ignition
    float angleNorm = fract((atan(pos.z, pos.x + 1e-5) + 3.14159265) / 6.2831853 + aHeight * 1.45);
    float threshold = aHeight * 0.84 + angleNorm * 0.16;
    float revealMask = smoothstep(threshold - 0.12, threshold + 0.04, uReveal * 1.15);
    float igniteFlash = smoothstep(0.0, 0.45, revealMask) * (1.0 - smoothstep(0.45, 1.0, revealMask));

    // Top-to-bottom Starlight Cascade Wave when clicking topper star
    float waveFront = 1.0 - uPulse * 1.22;
    float pulseWave = uPulse >= 0.0 ? exp(-pow((aHeight - waveFront) * 5.2, 2.0)) : 0.0;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float twinkle = 0.85 + 0.15 * sin(uTime * (1.8 + mod(aPhase, 2.4)) + aPhase * 5.0);

    gl_PointSize = aSize * (0.34 + 0.66 * revealMask + pulseWave * 0.85) * uPixelRatio * (27.5 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;

    vec3 grad = aHeight < 0.48
      ? mix(uColBottom, uColMid, smoothstep(0.03, 0.50, aHeight))
      : mix(uColMid, uColTop, smoothstep(0.42, 0.94, aHeight));

    float frost = smoothstep(0.64, 1.0, aRadial) * (0.30 + 0.36 * aTip);
    vec3 col = mix(grad, vec3(1.0, 0.988, 0.965), frost);

    vec3 fakeN = normalize(vec3(pos.x, 0.55, pos.z) + vec3(0.0, 0.001, 0.0));
    float keyLit = 0.72 + 0.42 * max(0.0, dot(fakeN, normalize(vec3(0.45, 0.52, 0.72))));
    float depthShade = 0.48 + 0.52 * pow(aRadial, 0.72);
    vColor = col * depthShade * keyLit * (twinkle + aTip * 0.24 + igniteFlash * 0.75) + vec3(1.0, 0.96, 0.82) * pulseWave * 1.65;
    vAlpha = clamp((0.76 + 0.24 * aRadial + pulseWave * 0.35) * revealMask, 0.0, 1.0);
  }
`;

export const foliageFrag = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float needle = pow(clamp(1.0 - (abs(uv.x) * 1.45 + abs(uv.y) * 1.45), 0.0, 1.0), 1.35);
    float core = pow(clamp(1.0 - d * 2.0, 0.0, 1.0), 1.45);
    gl_FragColor = vec4(vColor, max(needle, core * 0.88) * vAlpha);
  }
`;

export const frostVert = /* glsl */ `
  attribute float aHeight;
  attribute float aSize;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uPulse;

  varying float vAlpha;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float revealMask = smoothstep(aHeight * 0.86 - 0.05, aHeight * 0.86 + 0.10, uReveal * 1.12);
    float waveFront = 1.0 - uPulse * 1.25;
    float pulseWave = uPulse >= 0.0 ? exp(-pow((aHeight - waveFront) * 6.0, 2.0)) : 0.0;
    float shimmer = 0.65 + 0.35 * sin(uTime * 2.6 + aPhase * 8.0);
    vAlpha = (0.38 + 0.48 * shimmer + pulseWave * 0.5) * revealMask;
    gl_PointSize = aSize * (0.9 + pulseWave * 0.5) * uPixelRatio * (18.5 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const frostFrag = /* glsl */ `
  uniform vec3 uColFrost;
  varying float vAlpha;

  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float ice = pow(clamp(1.0 - d * 2.0, 0.0, 1.0), 2.1);
    gl_FragColor = vec4(uColFrost, ice * vAlpha);
  }
`;

export const glintVert = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aHeight;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReveal;
  uniform float uPulse;

  varying float vTwinkle;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float revealMask = smoothstep(aHeight * 0.88 - 0.06, aHeight * 0.88 + 0.12, uReveal * 1.12);
    float waveFront = 1.0 - uPulse * 1.25;
    float pulseWave = uPulse >= 0.0 ? exp(-pow((aHeight - waveFront) * 5.5, 2.0)) : 0.0;
    float pulse = pow(0.5 + 0.5 * sin(uTime * (1.7 + mod(aPhase, 2.1)) + aPhase * 6.283), 2.6);
    vTwinkle = clamp((0.22 + 0.78 * pulse + pulseWave * 0.9) * revealMask, 0.0, 1.2);
    gl_PointSize = aSize * (0.62 + 0.58 * pulse + pulseWave * 0.65) * revealMask * uPixelRatio * (114.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const glintFrag = /* glsl */ `
  uniform vec3 uColGlint;
  varying float vTwinkle;

  void main() {
    if (vTwinkle <= 0.01) discard;
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * d * 78.0);
    float spikeH = exp(-abs(uv.y) * 44.0) * exp(-abs(uv.x) * 5.8);
    float spikeV = exp(-abs(uv.x) * 44.0) * exp(-abs(uv.y) * 5.8);
    float glow = exp(-d * d * 18.0) * 0.22;

    float intensity = clamp(core + (spikeH + spikeV) * 0.78 + glow, 0.0, 1.0);
    gl_FragColor = vec4(uColGlint * (1.0 + core * 0.55), intensity * vTwinkle);
  }
`;

export const ribbonVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ribbonFrag = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uPulse;
  uniform vec3 uColRibbon;
  varying vec2 vUv;

  void main() {
    float revealMask = smoothstep(vUv.x - 0.08, vUv.x + 0.02, uReveal * 1.08);
    if (revealMask <= 0.01) discard;

    float flow1 = 0.5 + 0.5 * sin(vUv.x * 26.0 - uTime * 2.2);
    float flow2 = 0.5 + 0.5 * sin(vUv.x * 52.0 + uTime * 1.4);
    float sparkle = pow(flow1, 3.0) * 0.65 + pow(flow2, 5.0) * 0.35;

    float waveFront = 1.0 - uPulse * 1.25;
    float pulseBoost = uPulse >= 0.0 ? exp(-pow((vUv.x - waveFront) * 6.0, 2.0)) : 0.0;

    float edgeFade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    vec3 col = mix(uColRibbon, vec3(1.0, 0.98, 0.92), 0.32 + sparkle * 0.42 + pulseBoost * 0.5);
    float alpha = (0.15 + sparkle * 0.28 + pulseBoost * 0.38) * edgeFade * revealMask;
    gl_FragColor = vec4(col, alpha);
  }
`;

export const starFlareVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const starFlareFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColAccent;
  uniform float uBoost;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.5);
    float d = length(p);
    if (d > 0.5) discard;

    float breath = 0.90 + 0.10 * sin(uTime * 2.2);
    float core = exp(-d * d * 95.0);
    float spikeH = exp(-abs(p.y) * 52.0) * exp(-abs(p.x) * 3.8);
    float spikeV = exp(-abs(p.x) * 52.0) * exp(-abs(p.y) * 4.4);

    vec2 diag = vec2(p.x + p.y, p.x - p.y) * 0.7071;
    float spikeD1 = exp(-abs(diag.y) * 58.0) * exp(-abs(diag.x) * 8.5);
    float spikeD2 = exp(-abs(diag.x) * 58.0) * exp(-abs(diag.y) * 8.5);

    float edgeMask = smoothstep(0.49, 0.14, d);
    float aura = exp(-d * d * 26.0) * 0.30;
    float intensity = clamp(core * 1.2 + (spikeH + spikeV) * 0.85 + (spikeD1 + spikeD2) * 0.42 + aura, 0.0, 1.35) * edgeMask;
    vec3 col = mix(uColAccent, vec3(1.0, 0.99, 0.95), clamp(core + (spikeH + spikeV) * 0.55, 0.0, 1.0));
    gl_FragColor = vec4(col * (breath + uBoost * 0.65), intensity * (0.92 + uBoost * 0.25));
  }
`;
