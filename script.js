//inspired by https://x.com/XorDev and https://x.com/lamps_apple
(function () {
  const canvas = document.getElementById('glcanvas');
  const gl = canvas.getContext('webgl');
  if (!gl) {
    alert("WebGL not supported");
    return;
  }

  // Control variables
  let animationSpeed = 0.2;
  let intensity = 0.2;
  let zoomLevel = 0.7;
  let brightness = 1.5;
  let audioActive = false;

  // --- Sound System ---
  class SoundFX {
    static ctx = null;
    static master = null;
    static drone = null;

    static init() {
      if (this.ctx) return;
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.setValueAtTime(0.3, this.ctx.currentTime);
      this.master.connect(this.ctx.destination);
      this.startDrone();
    }

    static startDrone() {
      if (!this.ctx) return;
      // Gravitational Hum (Low frequency)
      this.drone = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      this.drone.type = 'sine';
      this.drone.frequency.setValueAtTime(32.7, this.ctx.currentTime); // C1

      g.gain.setValueAtTime(0, this.ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.2, this.ctx.currentTime + 2);

      this.drone.connect(g);
      g.connect(this.master);
      this.drone.start();
    }

    static toggle(active) {
      if (!this.ctx) this.init();
      if (active) {
        this.ctx.resume();
        this.master.gain.setTargetAtTime(0.3, this.ctx.currentTime, 0.5);
      } else {
        this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5);
      }
    }
  }

  // Setup control listeners
  function setupControls() {
    // Speed control
    const speedSlider = document.getElementById('speed');
    const speedValue = document.getElementById('speedValue');
    speedSlider.addEventListener('input', (e) => {
      animationSpeed = parseFloat(e.target.value);
      speedValue.textContent = animationSpeed.toFixed(1);
    });

    // Intensity control
    const intensitySlider = document.getElementById('intensity');
    const intensityValue = document.getElementById('intensityValue');
    intensitySlider.addEventListener('input', (e) => {
      intensity = parseFloat(e.target.value);
      intensityValue.textContent = intensity.toFixed(1);
    });

    // Zoom control
    const zoomSlider = document.getElementById('zoom');
    const zoomValue = document.getElementById('zoomValue');
    zoomSlider.addEventListener('input', (e) => {
      zoomLevel = parseFloat(e.target.value);
      zoomValue.textContent = zoomLevel.toFixed(1);
    });

    // Brightness control
    const brightnessSlider = document.getElementById('brightness');
    const brightnessValue = document.getElementById('brightnessValue');
    brightnessSlider.addEventListener('input', (e) => {
      brightness = parseFloat(e.target.value);
      brightnessValue.textContent = brightness.toFixed(1);
    });

    // Preset buttons
    const presetButtons = document.querySelectorAll('.preset-btn');
    presetButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const preset = e.target.dataset.preset;
        applyPreset(preset);
      });
    });

    // Default button
    const defaultBtn = document.getElementById('defaultBtn');
    defaultBtn.addEventListener('click', () => {
      applyDefault();
    });

    // Intro Logic
    const intro = document.getElementById('intro-overlay');
    const closeIntro = document.getElementById('closeIntro');
    const helpBtn = document.getElementById('helpBtn');

    closeIntro.addEventListener('click', () => {
      intro.classList.add('hidden');
      localStorage.setItem('blackhole_visited', 'true');
    });

    helpBtn.addEventListener('click', () => {
      intro.classList.remove('hidden');
    });

    if (localStorage.getItem('blackhole_visited')) {
      intro.classList.add('hidden');
    }

    // Functional Actions
    document.getElementById('audioToggle').addEventListener('click', (e) => {
      audioActive = !audioActive;
      SoundFX.toggle(audioActive);
      e.target.textContent = audioActive ? "🔊 Audio On" : "🔇 Audio Off";
      e.target.classList.toggle('active', audioActive);
    });

    document.getElementById('downloadBtn').addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `black-hole-${Date.now()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    });

    document.getElementById('shareBtn').addEventListener('click', () => {
      const config = `🌌 BLACK HOLE CONFIG 🌌\nSpeed: ${animationSpeed}\nIntensity: ${intensity}\nZoom: ${zoomLevel}\nBrightness: ${brightness}\nView it at: ${window.location.href}`;
      navigator.clipboard.writeText(config).then(() => {
        alert("Cosmic Config copied to clipboard!");
      });
    });
  }

  function applyPreset(preset) {
    const presets = {
      calm: { speed: 0.05, intensity: 0.05, zoom: 1.2, brightness: 1.0 },
      intense: { speed: 0.8, intensity: 0.8, zoom: 0.5, brightness: 2.5 },
      spiral: { speed: 0.5, intensity: 0.6, zoom: 0.7, brightness: 2.0 },
      pulse: { speed: 0.3, intensity: 0.4, zoom: 0.8, brightness: 1.8 },
      chaos: { speed: 1.0, intensity: 1.0, zoom: 0.3, brightness: 3.0 }
    };

    const settings = presets[preset];
    if (settings) {
      // Update values
      animationSpeed = settings.speed;
      intensity = settings.intensity;
      zoomLevel = settings.zoom;
      brightness = settings.brightness;

      // Update UI
      document.getElementById('speed').value = settings.speed;
      document.getElementById('speedValue').textContent = settings.speed.toFixed(1);
      document.getElementById('intensity').value = settings.intensity;
      document.getElementById('intensityValue').textContent = settings.intensity.toFixed(1);
      document.getElementById('zoom').value = settings.zoom;
      document.getElementById('zoomValue').textContent = settings.zoom.toFixed(1);
      document.getElementById('brightness').value = settings.brightness;
      document.getElementById('brightnessValue').textContent = settings.brightness.toFixed(1);
    }
  }

  function applyDefault() {
    // Reset to original values
    const defaultSettings = { speed: 0.2, intensity: 0.2, zoom: 0.7, brightness: 1.5 };

    // Update values
    animationSpeed = defaultSettings.speed;
    intensity = defaultSettings.intensity;
    zoomLevel = defaultSettings.zoom;
    brightness = defaultSettings.brightness;

    // Update UI
    document.getElementById('speed').value = defaultSettings.speed;
    document.getElementById('speedValue').textContent = defaultSettings.speed.toFixed(1);
    document.getElementById('intensity').value = defaultSettings.intensity;
    document.getElementById('intensityValue').textContent = defaultSettings.intensity.toFixed(1);
    document.getElementById('zoom').value = defaultSettings.zoom;
    document.getElementById('zoomValue').textContent = defaultSettings.zoom.toFixed(1);
    document.getElementById('brightness').value = defaultSettings.brightness;
    document.getElementById('brightnessValue').textContent = defaultSettings.brightness.toFixed(1);
  }

  // Vertex shader: simple pass-through of positions.
  const vsSource = `
        attribute vec2 a_position;
        void main() {
          gl_Position = vec4(a_position, 0.0, 1.0);
        }
      `;

  // Fragment shader: computes a background image layer and an animated layer,
  // then blends them (animation on top at 50% opacity), with brightness boosting.
  const fsSource = `
        precision mediump float;
        uniform float t;
        uniform vec2 r;
        uniform float speed;
        uniform float intensity;
        uniform float zoom;
        uniform float brightness;
        
        // Custom tanh function for vec2 since built-in tanh is unavailable in WebGL GLSL.
        vec2 myTanh(vec2 x) {
          vec2 ex = exp(x);
          vec2 emx = exp(-x);
          return (ex - emx) / (ex + emx);
        }
        
        void main() {
          vec4 o_bg = vec4(0.0);
          vec4 o_anim = vec4(0.0);

          // ---------------------------
          // Background (Image) Layer
          // ---------------------------
          {
            // Use gl_FragCoord.xy (pixel coordinates).
            vec2 p_img = (gl_FragCoord.xy * 2.0 - r) / r.y * mat2(1.0, -1.0, 1.0, 1.0);
            vec2 l_val = myTanh(p_img * 5.0 + 2.0);
            l_val = min(l_val, l_val * 3.0);
            vec2 clamped = clamp(l_val, -2.0, 0.0);
            float diff_y = clamped.y - l_val.y;
            // Avoid division by zero with a small epsilon:
            float safe_px = abs(p_img.x) < 0.001 ? 0.001 : p_img.x;
            float term = (0.1 - max(0.01 - dot(p_img, p_img) / 200.0, 0.0) * (diff_y / safe_px))
                         / abs(length(p_img) - 0.7);
            o_bg += vec4(term);
            // Ensure non-negative values:
            o_bg *= max(o_bg, vec4(0.0));
          }

          // ---------------------------
          // Foreground (Animation) Layer
          // ---------------------------
          {
            vec2 p_anim = (gl_FragCoord.xy * 2.0 - r) / r.y / zoom;
            vec2 d = vec2(-1.0, 1.0);
            float denom = 0.1 + 5.0 / dot(5.0 * p_anim - d, 5.0 * p_anim - d);
            vec2 c = p_anim * mat2(1.0, 1.0, d.x / denom, d.y / denom);
            vec2 v = c;
            // Apply a time-varying transformation:
            v *= mat2(cos(log(length(v)) + t * speed + vec4(0.0, 33.0, 11.0, 0.0))) * 5.0;
            vec4 animAccum = vec4(0.0);
            for (int i = 1; i <= 9; i++) {
              float fi = float(i);
              animAccum += sin(vec4(v.x, v.y, v.y, v.x)) + vec4(1.0);
              v += 0.7 * sin(vec2(v.y, v.x) * fi + t) / fi + 0.5;
            }
            vec4 animTerm = 1.0 - exp(-exp(c.x * vec4(0.6, -0.4, -1.0, 0.0))
                              / animAccum
                              / (0.1 + 0.1 * pow(length(sin(v / 0.3) * 0.2 + c * vec2(1.0, 2.0)) - 1.0, 2.0))
                              / (1.0 + 7.0 * exp(0.3 * c.y - dot(c, c)))
                              / (0.03 + abs(length(p_anim) - 0.7)) * intensity);
            o_anim += animTerm;
          }

          // ---------------------------
          // Blend Layers: animation at 50% opacity over image.
          // Boost brightness so output isn't pitch black.
          // ---------------------------
          vec4 finalColor = mix(o_bg, o_anim, 0.5) * brightness;
          finalColor = clamp(finalColor, 0.0, 1.0);
          gl_FragColor = finalColor;
        }
      `;

  // Shader compilation utility.
  function createShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile failed with: ' + gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  // Program creation utility.
  function createProgram(gl, vsSource, fsSource) {
    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vsSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fsSource);
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program failed to link: ' + gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    return program;
  }

  const program = createProgram(gl, vsSource, fsSource);
  gl.useProgram(program);

  // Get attribute and uniform locations.
  const positionLocation = gl.getAttribLocation(program, 'a_position');
  const timeLocation = gl.getUniformLocation(program, 't');
  const resolutionLocation = gl.getUniformLocation(program, 'r');
  const speedLocation = gl.getUniformLocation(program, 'speed');
  const intensityLocation = gl.getUniformLocation(program, 'intensity');
  const zoomLocation = gl.getUniformLocation(program, 'zoom');
  const brightnessLocation = gl.getUniformLocation(program, 'brightness');

  // Set up a full-screen quad.
  const vertices = new Float32Array([
    -1, -1,
    1, -1,
    -1, 1,
    -1, 1,
    1, -1,
    1, 1,
  ]);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

  // Resize canvas.
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  }
  window.addEventListener('resize', resize);
  resize();

  let startTime = performance.now();
  // Render loop.
  function render() {
    let currentTime = performance.now();
    let delta = (currentTime - startTime) / 1000;
    gl.uniform1f(timeLocation, delta);
    gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
    gl.uniform1f(speedLocation, animationSpeed);
    gl.uniform1f(intensityLocation, intensity);
    gl.uniform1f(zoomLocation, zoomLevel);
    gl.uniform1f(brightnessLocation, brightness);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    requestAnimationFrame(render);
  }

  // Initialize controls
  setupControls();
  requestAnimationFrame(render);
})();