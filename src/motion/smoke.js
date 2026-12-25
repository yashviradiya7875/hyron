import {
  LinearSRGBColorSpace,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector4,
  WebGLRenderer,
} from 'three';

const MAX_PIXELS = 420_000; // smoke is soft, so it is drawn small and scaled up
const MIN_SCALE = 0.45;

const vertexShader = /* glsl */ `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

/*
  One full-screen pass: smoke lit from behind the bike, a curved horizon, and a wet floor that
  mirrors both. All lengths are in bike widths, so the scene keeps its shape on every screen.
*/
const fragmentShader = /* glsl */ `
  precision highp float;

  uniform vec4 uBike;   // centre x, floor y, bike width (px, y up), glass half-width (bike widths)
  uniform float uTime;
  uniform float uPower; // 0 lamps off, 1 on
  uniform float uFront; // 1 draws only the thin mist in front of the tyres

  const vec3 CYAN = vec3(0.031, 0.976, 0.925);

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  const mat2 TURN = mat2(0.8, 0.6, -0.6, 0.8);

  float fbm(vec2 p) {
    float sum = 0.0, gain = 0.5;
    for (int i = 0; i < 5; i++) {
      sum += gain * noise(p);
      p = TURN * p * 2.03 + 7.1;
      gain *= 0.5;
    }
    return sum;
  }

  // Domain-warped noise: billows that roll and fold instead of sliding past
  float billow(vec2 p, float t) {
    vec2 q = vec2(fbm(p + vec2(0.0, -t * 0.55)), fbm(p + vec2(5.2, 1.3 - t * 0.4)));
    float n = fbm(p + 1.9 * q + vec2(t * 0.22, -t * 0.7));
    return smoothstep(0.36, 0.80, n + 0.12 * q.x);
  }

  float blob(vec2 p, vec2 c, vec2 r) {
    vec2 d = (p - c) / r;
    return exp(-dot(d, d));
  }

  // How much light reaches each part of the room
  float lighting(vec2 p) {
    return 0.85 * blob(p, vec2(0.02, 0.22), vec2(0.52, 0.42))
         + 0.95 * blob(p, vec2(-0.64, 0.12), vec2(0.36, 0.25))
         + 1.05 * blob(p, vec2(0.66, 0.20), vec2(0.32, 0.38));
  }

  vec3 grade(float v) {
    return CYAN * v * mix(0.55, 1.0, smoothstep(0.0, 0.55, v));
  }

  void main() {
    vec2 p = (gl_FragCoord.xy - uBike.xy) / uBike.z;
    float t = uTime * 0.075;
    float power = mix(0.35, 1.0, uPower);
    vec3 color = vec3(0.0);

    if (uFront > 0.5) {
      // Low mist drifting across the tyres
      float band = exp(-pow((p.y + 0.015) / 0.075, 2.0)) * smoothstep(1.0, 0.25, abs(p.x));
      float mist = billow(vec2(p.x * 1.7 - t * 0.5, p.y * 4.2) + 11.0, t);
      color = grade(band * mist * 0.34 * power);
    } else {
      // The floor is a disc, so its far edge curves away on both sides
      float horizon = 0.035 - 0.052 * p.x * p.x;
      float above = p.y - horizon;

      if (above > 0.0) {
        float density = billow(p * vec2(1.55, 1.9) + 3.0, t);
        float settle = mix(1.0, 0.42, smoothstep(0.0, 0.62, p.y));
        float light = lighting(p);
        float v = light * (0.12 + 0.82 * density * settle);
        v += 0.12 * exp(-above * 16.0) * smoothstep(1.05, 0.2, abs(p.x));
        color = grade(v * power);
      } else {
        // Wet floor: the room mirrored, stretched downwards and broken up by the surface
        float depth = -above;
        float ripple = fbm(vec2(p.x * 6.0, p.y * 60.0)) - 0.5;
        float x = p.x + ripple * (0.012 + depth * 0.10);
        // Bright things above become tall streaks: the glass, and the haze beside each wheel
        float glass = smoothstep(uBike.w + 0.05, uBike.w - 0.07, abs(x));
        float columns = 0.30 + 1.1 * smoothstep(0.36, 0.70, fbm(vec2(x * 13.0, 2.0 + p.y * 0.7)));
        float beams = exp(-pow((x + 0.60) / 0.045, 2.0)) + 0.55 * exp(-pow((x + 0.72) / 0.02, 2.0))
                    + 0.9 * exp(-pow((x - 0.60) / 0.04, 2.0)) + 0.4 * exp(-pow((x - 0.70) / 0.02, 2.0));
        float sheen = 0.45 + 0.95 * smoothstep(0.30, 0.72, fbm(vec2(p.x * 2.6 + 2.0, p.y * 34.0)));
        float v = 0.62 * glass * columns * exp(-depth * 6.5)
                + 0.50 * beams * exp(-depth * 9.0)
                + 0.26 * lighting(vec2(p.x, depth)) * columns * exp(-depth * 5.0);
        v *= sheen;
        color = grade(v * power);
      }

      // Edge of the disc catches the light, brightest beside the wheels
      float width = 1.3 / uBike.z;
      float line = exp(-pow(above / width, 2.0)) + 0.22 * exp(-abs(above) * 110.0);
      float along = blob(vec2(p.x, 0.0), vec2(-0.60, 0.0), vec2(0.20, 1.0))
                  + blob(vec2(p.x, 0.0), vec2(0.66, 0.0), vec2(0.20, 1.0)) + 0.1 * smoothstep(1.2, 0.3, abs(p.x));
      color += CYAN * line * along * 0.62 * power;
    }

    // Dither hides banding in the long dark gradients
    color += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 160.0 * step(0.002, color.g);
    gl_FragColor = vec4(max(color, 0.0), max(color.r, max(color.g, color.b)));
  }
`;

/**
 * Smoke, horizon and wet floor behind the bike, with thin mist in front of it.
 * One WebGL context draws both layers; the front one is copied to a 2D canvas above the bike.
 * Sets `has-smoke` on the root element while it is running.
 * Returns `light.power`, which the entrance animates when the headlamp strikes.
 */
export async function createSmoke({ still = false } = {}) {
  const back = document.querySelector('.smoke--back');
  const front = document.querySelector('.smoke--front');
  const wall = document.querySelector('.shard');
  const bike = document.querySelector('.bike');

  const renderer = new WebGLRenderer({ canvas: back, alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.outputColorSpace = LinearSRGBColorSpace; // colours are already display values
  const context = front.getContext('2d');

  const uniforms = {
    uBike: { value: new Vector4() },
    uTime: { value: 40 },
    uPower: { value: 1 },
    uFront: { value: 0 },
  };
  const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false });
  const scene = new Scene();
  const quad = new Mesh(new PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  scene.add(quad);
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let quality = 1;
  let lost = false;

  function resize() {
    const { innerWidth: width, innerHeight: height } = window;
    const scale = Math.max(MIN_SCALE * quality, Math.min(1, Math.sqrt(MAX_PIXELS / (width * height)) * quality));
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    renderer.setSize(w, h, false);
    front.width = w;
    front.height = h;

    const wallBox = wall.getBoundingClientRect();
    uniforms.uBike.value.set(
      ((wallBox.left + wallBox.right) / 2) * scale,
      (height - wallBox.bottom) * scale,
      bike.offsetWidth * scale,
      wallBox.width / 2 / bike.offsetWidth,
    );
  }

  function draw() {
    if (lost) return;
    uniforms.uFront.value = 1;
    renderer.render(scene, camera);
    context.clearRect(0, 0, front.width, front.height);
    context.drawImage(back, 0, 0);
    uniforms.uFront.value = 0;
    renderer.render(scene, camera);
  }

  resize();
  await renderer.compileAsync(scene, camera);
  draw();

  // Phones may take the GPU away at any time. Fall back to the CSS atmosphere until it returns.
  const show = () => document.documentElement.classList.toggle('has-smoke', !lost);
  back.addEventListener('webglcontextlost', () => {
    lost = true;
    show();
  });
  back.addEventListener('webglcontextrestored', () => {
    lost = false;
    resize();
    draw();
    show();
  });
  lost = renderer.getContext().isContextLost();
  show();

  const light = {
    get power() {
      return uniforms.uPower.value;
    },
    set power(value) {
      uniforms.uPower.value = value;
      if (still) draw();
    },
  };

  let last = 0;
  let slow = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const delta = now - last;
    if (delta < 30) return; // about 30 frames a second is plenty for smoke
    last = now;
    if (delta > 250) return; // tab was hidden, or a one-off stall
    uniforms.uTime.value += delta / 1000;
    draw();

    // Step the resolution down on devices that cannot keep up
    slow = delta > 48 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 24 && quality > 0.5) {
      quality -= 0.25;
      slow = 0;
      resize();
    }
  }

  addEventListener('resize', () => {
    resize();
    draw();
  });
  if (!still) requestAnimationFrame(tick);

  return { light };
}
