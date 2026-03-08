import { Mesh, Program, Renderer, Triangle, Vec2 } from 'ogl'
import type { AuroraEngineConfig } from '../types'

const VERT = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
}`

const FRAG = `#version 300 es
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uSpeed;
uniform float uBrightness;

in vec2 vUv;
out vec4 fragColor;

mat2 mm2(in float a){float c = cos(a), s = sin(a);return mat2(c,s,-s,c);}
mat2 m2 = mat2(0.95534, 0.29552, -0.29552, 0.95534);

float tri(in float x){return clamp(abs(fract(x)-.5),0.01,0.49);}
vec2 tri2(in vec2 p){return vec2(tri(p.x)+tri(p.y),tri(p.y+tri(p.x)));}

float triNoise2d(in vec2 p, float spd) {
    float z=1.8;
    float z2=2.5;
    float rz = 0.;
    p *= mm2(p.x*0.06);
    vec2 bp = p;
    for (float i=0.; i<5.; i++ ) {
        vec2 dg = tri2(bp*1.85)*.75;
        dg *= mm2(uTime * spd);
        p -= dg/z2;
        bp *= 1.3;
        z2 *= .45;
        z *= .42;
        p *= 1.21 + (rz-1.0)*.02;
        rz += tri(p.x+tri(p.y))*z;
        p *= -m2;
    }
    return clamp(1./pow(rz*29., 1.3),0.,.55);
}

float hash21(in vec2 n){ return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453); }

vec4 aurora(vec3 ro, vec3 rd) {
    vec4 col = vec4(0);
    vec4 avgCol = vec4(0);
    for(float i=0.; i<50.; i++) {
        float of = 0.006*hash21(gl_FragCoord.xy)*smoothstep(0.,15., i);
        float pt = ((.8+pow(i,1.4)*.002)-ro.y)/(rd.y*2.+0.4);
        pt -= of;
        vec3 bpos = ro + pt*rd;
        vec2 p = bpos.zx;
        float rzt = triNoise2d(p, 0.06);
        vec4 col2 = vec4(0,0,0, rzt);
        col2.rgb = (sin(1.-vec3(2.15,-.5, 1.2)+i*0.043)*0.5+0.5)*rzt;
        avgCol = mix(avgCol, col2, .5);
        col += avgCol*exp2(-i*0.065 - 2.5)*smoothstep(0.,5., i);
    }
    col *= (clamp(rd.y*15.+.4,0.,1.));
    return col * uBrightness;
}

vec3 nmzHash33(vec3 q) {
    uvec3 p = uvec3(ivec3(q));
    p = p*uvec3(374761393U, 1103515245U, 668265263U) + p.zxy + p.yzx;
    p = p.yzx*(p.zxy^(p >> 3U));
    return vec3(p^(p >> 16U))*(1.0/vec3(0xffffffffU));
}

vec3 stars(in vec3 p) {
    vec3 c = vec3(0.);
    float res = uResolution.x;
    for (float i=0.;i<4.;i++) {
        vec3 q = fract(p*(.15*res))-0.5;
        vec3 id = floor(p*(.15*res));
        vec2 rn = nmzHash33(id).xy;
        float c2 = 1.-smoothstep(0.,.6,length(q));
        c2 *= step(rn.x,.0005+i*i*0.001);
        c += c2*(mix(vec3(1.0,0.49,0.1),vec3(0.75,0.9,1.),rn.y)*0.1+0.9);
        p *= 1.3;
    }
    return c*c*.8;
}

vec3 bg(in vec3 rd) {
    float sd = dot(normalize(vec3(-0.5, -0.6, 0.9)), rd)*0.5+0.5;
    sd = pow(sd, 5.);
    vec3 col = mix(vec3(0.05,0.1,0.2), vec3(0.1,0.05,0.2), sd);
    return col*.63;
}

void main() {
    vec2 q = gl_FragCoord.xy / uResolution.xy;
    vec2 p = q - 0.5;
    p.x *= uResolution.x/uResolution.y;

    vec3 ro = vec3(0,0,-6.7);
    vec3 rd = normalize(vec3(p,1.3));

    vec2 mo = uMouse.xy / uResolution.xy - 0.5;
    if (length(uMouse) < 1.0) mo = vec2(-0.1, 0.1);

    mo.x *= uResolution.x/uResolution.y;
    rd.yz *= mm2(mo.y);
    rd.xz *= mm2(mo.x + sin(uTime * 0.05 * uSpeed)*0.2);

    vec3 col = vec3(0.);
    float fade = smoothstep(0.,0.01,abs(rd.y))*0.1+0.9;

    if (rd.y > 0.){
        vec4 aur = smoothstep(0.,1.5,aurora(ro,rd))*fade;
        col = bg(rd)*fade;
        col += stars(rd);
        col = col*(1.-aur.a) + aur.rgb;
    } else {
        vec3 brd = rd;
        brd.y = abs(rd.y);
        col = bg(brd)*fade*0.6;
        vec4 aur = smoothstep(0.0,2.5,aurora(ro,brd));
        col += stars(brd)*0.1;
        col = col*(1.-aur.a) + aur.rgb;
        vec3 pos = ro + ((0.5-ro.y)/brd.y)*brd;
        float nz2 = triNoise2d(pos.xz*vec2(.5,.7), 0.);
        col += mix(vec3(0.2,0.25,0.5)*0.08,vec3(0.3,0.3,0.5)*0.7, nz2*0.4);
    }

    fragColor = vec4(col, 1.);
}
`

export class AuroraEngine {
  renderer: Renderer
  gl: any
  program: Program
  mesh: Mesh
  raf: number = 0
  container: HTMLElement
  private ro?: ResizeObserver
  private t0: number = performance.now()
  private _isPaused = false
  private pausedTime = 0
  private pauseStartTime = 0
  private config: AuroraEngineConfig

  private handlePointerMove = (event: PointerEvent) => {
    if (!this.config.interactive) return
    const rect = this.container.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = rect.height - (event.clientY - rect.top)
    this.program.uniforms.uMouse.value.set(x, y)
  }

  private handlePointerLeave = () => {
    this.program.uniforms.uMouse.value.set(0, 0)
  }

  get isPaused() {
    return this._isPaused
  }

  constructor(container: HTMLElement, config: AuroraEngineConfig) {
    this.container = container
    this.config = config

    this.renderer = new Renderer({
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      alpha: false,
    })
    this.gl = this.renderer.gl
    this.container.appendChild(this.gl.canvas)

    const geometry = new Triangle(this.gl)
    this.program = new Program(this.gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new Vec2(0, 0) },
        uMouse: { value: new Vec2(0, 0) },
        uSpeed: { value: this.config.speed },
        uBrightness: { value: this.config.brightness },
      },
    })

    this.mesh = new Mesh(this.gl, { geometry, program: this.program })

    this.ro = new ResizeObserver(() => this.resize())
    this.ro.observe(this.container)
    this.resize()

    if (this.config.interactive) {
      this.container.addEventListener('pointermove', this.handlePointerMove)
      this.container.addEventListener('pointerleave', this.handlePointerLeave)
    }

    this.loop(this.t0)
  }

  private loop = (time: number) => {
    this.raf = requestAnimationFrame(this.loop)
    if (this._isPaused) return
    const rawSeconds = (time - this.t0 - this.pausedTime) * 0.001
    this.program.uniforms.uTime.value = rawSeconds
    this.renderer.render({ scene: this.mesh })
  }

  resize() {
    const width = Math.max(1, Math.floor(this.container.clientWidth))
    const height = Math.max(1, Math.floor(this.container.clientHeight))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.renderer.setSize(width * dpr, height * dpr)
    this.gl.canvas.style.width = `${width}px`
    this.gl.canvas.style.height = `${height}px`
    this.program.uniforms.uResolution.value.set(this.gl.canvas.width, this.gl.canvas.height)
  }

  updateConfig(config: Partial<AuroraEngineConfig>) {
    const prevInteractive = this.config.interactive
    this.config = { ...this.config, ...config }
    if (typeof this.config.speed === 'number')
      this.program.uniforms.uSpeed.value = this.config.speed
    if (typeof this.config.brightness === 'number')
      this.program.uniforms.uBrightness.value = this.config.brightness
    if (prevInteractive !== this.config.interactive) {
      if (this.config.interactive) {
        this.container.addEventListener('pointermove', this.handlePointerMove)
        this.container.addEventListener('pointerleave', this.handlePointerLeave)
      } else {
        this.container.removeEventListener('pointermove', this.handlePointerMove)
        this.container.removeEventListener('pointerleave', this.handlePointerLeave)
        this.program.uniforms.uMouse.value.set(0, 0)
      }
    }
  }

  pause() {
    if (!this._isPaused) {
      this._isPaused = true
      this.pauseStartTime = performance.now()
    }
  }

  resume() {
    if (this._isPaused) {
      this._isPaused = false
      this.pausedTime += performance.now() - this.pauseStartTime
    }
  }

  restart() {
    this.pausedTime = 0
    this.pauseStartTime = 0
    this.t0 = performance.now()
  }

  destroy() {
    if (this.raf) cancelAnimationFrame(this.raf)
    if (this.ro) this.ro.disconnect()
    this.container.removeEventListener('pointermove', this.handlePointerMove)
    this.container.removeEventListener('pointerleave', this.handlePointerLeave)
    if (this.container?.contains(this.gl.canvas))
      this.container.removeChild(this.gl.canvas)
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
