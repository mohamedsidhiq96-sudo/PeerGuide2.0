/* ============================================================
   PeerGuide — WebGL renderers (plain ES modules)
   HeroRenderer  : flowing ink→lime→teal gradient hero background
   NetworkRenderer: interactive peer-network constellation
   ============================================================ */

/* ---------- shared shader helpers ---------- */
function makeProgram(gl, vsSrc, fsSrc) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      throw new Error('shader compile ' + (type === gl.VERTEX_SHADER ? 'vertex' : 'fragment') + ': ' + gl.getShaderInfoLog(s));
    }
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error('link failed: ' + gl.getProgramInfoLog(prog));
  }
  return prog;
}

function fullscreenQuad(gl) {
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3, 3, -1, -1, 3]), gl.STATIC_DRAW);
  return buf;
}

/* ============================================================
   HERO — flowing gradient background
   ============================================================ */
const HERO_VS = `#version 100
precision highp float;
attribute vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }`;

const HERO_FS = `#version 100
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0,0.0)), c = hash(i + vec2(0.0,1.0)), d = hash(i + vec2(1.0,1.0));
  return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, amp = 0.5;
  for(int i = 0; i < 5; i++){ v += amp * noise(p); p = p * 2.03 + vec2(11.3, 7.7); amp *= 0.5; }
  return v;
}
void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float t = u_time * 0.10;
  vec2 p = uv + vec2(sin(t * 0.35) * 0.35, cos(t * 0.28) * 0.35);
  float n  = fbm(p + vec2(t * 0.05, -t * 0.04));
  float n2 = fbm(p * 2.0 - vec2(t * 0.06, t * 0.05));
  vec3 ink  = vec3(0.039, 0.082, 0.071);
  vec3 deep = vec3(0.075, 0.16, 0.14);
  vec3 teal = vec3(0.184, 0.83, 0.706);
  vec3 lime = vec3(0.784, 0.957, 0.345);
  vec3 sand = vec3(0.949, 0.941, 0.902);
  vec3 col = mix(ink, deep, smoothstep(0.2, 0.85, n));
  col = mix(col, teal, n2 * 0.35);
  col = mix(col, sand, smoothstep(0.78, 0.98, n) * 0.9);
  float ridge = fbm(p * 1.6 + vec2(t * 0.07, -t * 0.06)) * 0.5 + 0.5;
  col = mix(col, lime, smoothstep(0.55, 0.72, ridge) * 0.55);
  col += lime * (1.0 - smoothstep(0.75, 0.9, ridge)) * 0.35;
  vec2 md = u_mouse - uv;
  col += lime * smoothstep(0.2, 1.4, length(md) + 0.001) * 0.06;
  vec3 final = col;
  final = mix(final, sand, 0.5 - abs(uv.y * 2.0 - 1.0) * 0.5);
  final += lime * smoothstep(0.5, 0.15, abs(uv.y - 0.72)) * 0.08;
  gl_FragColor = vec4(final, 1.0);
}`;

export class HeroRenderer {
  constructor(canvasEl) {
    this.canvas = canvasEl;
    this.gl = null;
    this.prog = null;
    this.loc = {};
    this.mouse = { x: 0.5, y: 0.5 };
    this.running = false;
    this.raf = 0;
  }
  init() {
    const gl = this.canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    this.gl = gl;
    this.prog = makeProgram(gl, HERO_VS, HERO_FS);
    const quad = fullscreenQuad(gl);
    const aPos = gl.getAttribLocation(this.prog, 'a_pos');
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    this.loc.res   = gl.getUniformLocation(this.prog, 'u_res');
    this.loc.time  = gl.getUniformLocation(this.prog, 'u_time');
    this.loc.mouse = gl.getUniformLocation(this.prog, 'u_mouse');
    return true;
  }
  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(this.canvas.clientWidth * dpr);
    const h = Math.floor(this.canvas.clientHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
  }
  start() {
    if (this.running) return;
    this.running = true;
    const gl = this.gl;
    const draw = (tms) => {
      this.raf = requestAnimationFrame(draw);
      const t = tms * 0.001;
      this._resize();
      gl.useProgram(this.prog);
      gl.uniform2f(this.loc.res, this.canvas.width, this.canvas.height);
      gl.uniform1f(this.loc.time, t);
      gl.uniform2f(
        this.loc.mouse,
        (this.mouse.x * this.canvas.width - this.canvas.width * 0.5) / this.canvas.height,
        (this.mouse.y * this.canvas.height - this.canvas.height * 0.5) / this.canvas.height
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    draw(0);
  }
  setMouse(x, y) { this.mouse = { x, y }; }
  destroy() { cancelAnimationFrame(this.raf); this.running = false; }
}

/* ============================================================
   NETWORK — peer constellation
   ============================================================ */
const NET_VS = `#version 100
precision highp float;
attribute vec2 a_pos;
uniform vec2 u_res;
uniform vec2 u_offset;
uniform float u_scale;
void main(){
  vec2 p = (a_pos - u_offset) * u_scale + 0.5;
  p.x = (p.x - 0.5) * (u_res.y / u_res.x) + 0.5;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = 14.0;
}`;

const NET_POINT_FS = `#version 100
precision highp float;
uniform vec3 u_color;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c) * 2.0;
  float a = smoothstep(1.0, 0.15, d);
  gl_FragColor = vec4(u_color, a);
}`;

const NET_LINE_FS = `#version 100
precision highp float;
uniform vec3 u_color;
void main(){
  gl_FragColor = vec4(u_color, 0.55);
}`;

export class NetworkRenderer {
  constructor(canvasEl) {
    this.canvas = canvasEl;
    this.gl = null;
    this.nodes = [];
    this.edges = [];
    this.running = false;
    this.raf = 0;
    this.offset = { x: 0.5, y: 0.5 };
    this.scale = 0.5;
    this.targetOffset = { x: 0.5, y: 0.5 };
    this.targetScale = 0.5;
    this.mouse = { x: 0.5, y: 0.5 };
    this.progPoint = null;
    this.locPoint = {};
    this.progLine = null;
    this.locLine = {};
    this.pointBuf = null;
    this.lineBuf = null;
  }
  init() {
    const gl = this.canvas.getContext('webgl', { antialias: true });
    if (!gl) return false;
    this.gl = gl;
    this.progPoint = makeProgram(gl, NET_VS, NET_POINT_FS);
    this.locPoint.res    = gl.getUniformLocation(this.progPoint, 'u_res');
    this.locPoint.offset = gl.getUniformLocation(this.progPoint, 'u_offset');
    this.locPoint.scale  = gl.getUniformLocation(this.progPoint, 'u_scale');
    this.locPoint.color  = gl.getUniformLocation(this.progPoint, 'u_color');
    this.locPoint.aPos   = gl.getAttribLocation(this.progPoint, 'a_pos');

    this.progLine = makeProgram(gl, NET_VS, NET_LINE_FS);
    this.locLine.res    = gl.getUniformLocation(this.progLine, 'u_res');
    this.locLine.offset = gl.getUniformLocation(this.progLine, 'u_offset');
    this.locLine.scale  = gl.getUniformLocation(this.progLine, 'u_scale');
    this.locLine.color  = gl.getUniformLocation(this.progLine, 'u_color');
    this.locLine.aPos   = gl.getAttribLocation(this.progLine, 'a_pos');

    this.pointBuf = gl.createBuffer();
    this.lineBuf = gl.createBuffer();

    this._build(46);
    return true;
  }
  _build(count) {
    const nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: 0.2 + Math.random() * 0.6,
        y: 0.2 + Math.random() * 0.6,
        vx: (Math.random() - 0.5) * 0.0005,
        vy: (Math.random() - 0.5) * 0.0005,
        size: 6 + Math.random() * 10,
        color: i % 4 === 0 ? [0.784, 0.957, 0.345]
             : i % 4 === 1 ? [0.184, 0.83, 0.706]
             : i % 4 === 2 ? [0.949, 0.941, 0.902]
             : [0.6, 0.85, 0.75],
      });
    }
    const edges = [];
    for (let i = 0; i < count; i++) {
      const near = [];
      for (let j = 0; j < count; j++) {
        if (i === j) continue;
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (d < 0.34) near.push({ j, d });
      }
      near.sort((a, b) => a.d - b.d);
      for (let k = 0; k < Math.min(3, near.length); k++) {
        edges.push([i, near[k].j]);
      }
    }
    this.nodes = nodes;
    this.edges = edges;
  }
  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(this.canvas.clientWidth * dpr);
    const h = Math.floor(this.canvas.clientHeight * dpr);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
  }
  start() {
    if (this.running) return;
    this.running = true;
    const gl = this.gl;
    const draw = (tms) => {
      this.raf = requestAnimationFrame(draw);
      const t = tms * 0.001;
      this._resize();

      // ease camera
      this.offset.x += (this.targetOffset.x - this.offset.x) * 0.04;
      this.offset.y += (this.targetOffset.y - this.offset.y) * 0.04;
      this.scale += (this.targetScale - this.scale) * 0.06;

      // drift + gentle mouse repel
      const nodes = this.nodes;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.vx += (Math.random() - 0.5) * 0.00012;
        n.vy += (Math.random() - 0.5) * 0.00012;
        n.vx *= 0.97; n.vy *= 0.97;
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0.05 || n.x > 0.95) n.vx *= -1;
        if (n.y < 0.05 || n.y > 0.95) n.vy *= -1;
        const dx = n.x - this.mouse.x, dy = n.y - this.mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < 0.12 && d > 0.001) {
          n.x += (dx / d) * 0.0015;
          n.y += (dy / d) * 0.0015;
        }
      }

      gl.clearColor(0.039, 0.082, 0.071, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      // lines
      gl.useProgram(this.progLine);
      gl.uniform2f(this.locLine.res, this.canvas.width, this.canvas.height);
      gl.uniform2f(this.locLine.offset, this.offset.x, this.offset.y);
      gl.uniform1f(this.locLine.scale, this.scale);
      gl.uniform3f(this.locLine.color, 0.22, 0.55, 0.46);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.lineBuf);
      gl.enableVertexAttribArray(this.locLine.aPos);
      gl.vertexAttribPointer(this.locLine.aPos, 2, gl.FLOAT, false, 0, 0);
      const lineVerts = new Float32Array(this.edges.length * 4);
      for (let i = 0; i < this.edges.length; i++) {
        const e = this.edges[i];
        const a = nodes[e[0]], b = nodes[e[1]];
        lineVerts[i * 4]     = a.x;
        lineVerts[i * 4 + 1] = a.y;
        lineVerts[i * 4 + 2] = b.x;
        lineVerts[i * 4 + 3] = b.y;
      }
      gl.bufferData(gl.ARRAY_BUFFER, lineVerts, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.LINES, 0, this.edges.length * 2);

      // points
      gl.useProgram(this.progPoint);
      gl.uniform2f(this.locPoint.res, this.canvas.width, this.canvas.height);
      gl.uniform2f(this.locPoint.offset, this.offset.x, this.offset.y);
      gl.uniform1f(this.locPoint.scale, this.scale);
      gl.uniform3f(this.locPoint.color, 0.784, 0.957, 0.345);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.pointBuf);
      gl.enableVertexAttribArray(this.locPoint.aPos);
      gl.vertexAttribPointer(this.locPoint.aPos, 2, gl.FLOAT, false, 0, 0);
      const pointVerts = new Float32Array(nodes.length * 2);
      for (let i = 0; i < nodes.length; i++) {
        pointVerts[i * 2]     = nodes[i].x;
        pointVerts[i * 2 + 1] = nodes[i].y;
      }
      gl.bufferData(gl.ARRAY_BUFFER, pointVerts, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, nodes.length);
    };
    draw(0);
  }
  setOffset(x, y) { this.targetOffset = { x, y }; }
  setScale(s) { this.targetScale = s; }
  setMouse(x, y) { this.mouse = { x, y }; }
  destroy() { cancelAnimationFrame(this.raf); this.running = false; }
}