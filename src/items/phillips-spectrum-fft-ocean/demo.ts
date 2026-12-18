/* FFT海洋の波面。大小さまざまな波が重なった沖の海を船が進む。
   off は一方向の大きなうねりだけ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 10;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

// スペクトルから引いた波の集合(方向・波長・振幅・ループ内周期数)
const SPECTRUM = Array.from({ length: 24 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180; // 黄金角で方向を散らす
  const len = 7.5 * Math.pow(0.82, i % 12) + 0.7;
  return { dx: Math.cos(a) * 0.85 + 0.5, dz: Math.sin(a) * 0.85, len, amp: 0.16 * Math.pow(0.86, i % 12), cycles: 2 + (i % 7) };
});
function seaHeight(x: number, z: number, t: number, on: boolean): number {
  if (!on) return Math.sin((TAU / 7.5) * x - (TAU * 2 / LOOP) * t) * 0.24;
  let y = 0;
  for (const w of SPECTRUM.slice(0, 8)) {
    const d = Math.hypot(w.dx, w.dz);
    y += w.amp * Math.sin((TAU / w.len) * ((w.dx / d) * x + (w.dz / d) * z) - (TAU * w.cycles / LOOP) * t + w.len);
  }
  return y;
}
const demo: Demo = {
  id: "phillips-spectrum-fft-ocean", still: 2.5,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 0.7, 0), keyIntensity: 2.3, env: 0.35, fogNear: 14, fogFar: 36 });
    S.scene.background = new THREE.Color("#93bcd4");
    S.scene.fog = new THREE.Fog("#93bcd4", 14, 36);
    const waveGLSL = SPECTRUM.map((w) => {
      const d = Math.hypot(w.dx, w.dz);
      return `h += ${w.amp.toFixed(4)} * sin(${(TAU / w.len).toFixed(4)} * (${(w.dx / d).toFixed(3)}*p.x + ${(w.dz / d).toFixed(3)}*p.y) - ${(TAU * w.cycles / LOOP).toFixed(4)} * uTime + ${w.len.toFixed(3)});`;
    }).join("\n          ");
    const uniforms = { uTime: { value: 0 }, uOn: { value: 1 } };
    const seaMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        uniform float uTime; uniform float uOn;
        varying vec3 vW; varying float vH;
        float heightAt(vec2 p){
          float h = 0.0;
          ${waveGLSL}
          float swell = sin(0.838 * p.x - 1.257 * uTime) * 0.24;
          return mix(swell, h, uOn);
        }
        void main(){
          vec3 pos = position;
          float h = heightAt(pos.xz);
          float e = 0.22;
          float hx = heightAt(pos.xz + vec2(e,0.0));
          float hz = heightAt(pos.xz + vec2(0.0,e));
          pos.y += h;
          vH = h;
          vec4 w = modelMatrix * vec4(pos, 1.0); vW = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
          vNormalHack = normalize(vec3(h - hx, e, h - hz));
        }`.replace("vNormalHack", "vN"),
      fragmentShader: `
        varying vec3 vW; varying float vH; varying vec3 vN;
        void main(){
          vec3 n = normalize(vN);
          vec3 V = normalize(cameraPosition - vW);
          vec3 col = mix(vec3(0.02,0.18,0.28), vec3(0.06,0.45,0.52), smoothstep(-0.35,0.45,vH));
          float fres = pow(1.0 - max(dot(n,V),0.0), 3.0);
          col = mix(col, vec3(0.58,0.74,0.84), fres*0.6);
          vec3 L = normalize(vec3(-0.45,0.8,0.4));
          col += vec3(1.0,0.95,0.85) * pow(max(dot(reflect(-L,n),V),0.0),70.0) * 0.8;
          col = mix(col, vec3(0.95), smoothstep(0.44,0.58,vH)*0.65);
          gl_FragColor = vec4(col,1.0);
        }`,
    });
    // varying宣言を頂点側にも足す
    seaMat.vertexShader = seaMat.vertexShader.replace("varying vec3 vW; varying float vH;", "varying vec3 vW; varying float vH; varying vec3 vN;");
    const seaGeo = new THREE.PlaneGeometry(34, 22, 200, 130);
    seaGeo.rotateX(-Math.PI / 2);
    const sea = mesh(seaGeo, seaMat, 0, 0.1, -3);
    sea.castShadow = false; S.scene.add(sea);
    // 船
    const ship = new THREE.Group();
    const hull = box(2.6, 0.62, 0.95, "#7a3b2e", 0, 0.32, 0, 0.6);
    const bow = box(0.85, 0.56, 0.68, "#7a3b2e", 1.55, 0.34, 0, 0.6);
    bow.rotation.y = 0.6;
    ship.add(hull, bow, box(0.85, 0.62, 0.72, "#e8e2d6", -0.55, 0.92, 0, 0.7),
      box(0.7, 0.3, 0.74, "#3c4a56", -0.55, 1.05, 0, 0.4), cyl(0.09, 0.11, 0.75, "#33373f", -1.05, 1.05, 0),
      cyl(0.03, 0.03, 1.5, "#6b4a33", 0.65, 1.35, 0));
    const flag = box(0.42, 0.24, 0.02, "#c9553e", 0.88, 1.98, 0, 0.8);
    ship.add(flag);
    ship.position.set(-0.4, 0.25, 0.4); ship.rotation.y = -0.18;
    S.scene.add(ship);
    S.camera.fov = 38; S.camera.position.set(0.6, 2.6, 8.2); S.target.set(0, 0.7, -1);
    let heave = 0;
    return {
      update(t, on) {
        const tt = ph(t) * LOOP;
        uniforms.uTime.value = tt;
        uniforms.uOn.value = on ? 1 : 0;
        heave = seaHeight(-0.4, 0.4, tt, on);
        ship.position.y = 0.28 + heave * 0.85;
        ship.rotation.z = (seaHeight(0.9, 0.4, tt, on) - seaHeight(-1.7, 0.4, tt, on)) * 0.16;
        ship.rotation.x = (seaHeight(-0.4, 1.3, tt, on) - seaHeight(-0.4, -0.5, tt, on)) * 0.22;
        flag.rotation.y = Math.sin(ph(t) * TAU * 6) * 0.35;
      },
      hud(_t, on) {
        const rms = Math.sqrt(SPECTRUM.reduce((a, w) => a + w.amp * w.amp, 0) / 2);
        return { tag: on ? "大小の波が重なる沖の海" : "一方向のうねりだけ",
          lines: [on ? `波成分 ${SPECTRUM.length} 本 · 波高RMS ${fmt.num(rms)} m` : "波成分 1 本",
                  `船の上下 ${fmt.num(heave)} m`] };
      },
      select: [ship],
    };
  },
};
export default demo;
