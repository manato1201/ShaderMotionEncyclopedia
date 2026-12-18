/* ゲルストナー波の海面。波頭が尖り谷が丸い海にブイが揺れる。
   off は単純なサイン波のうねり。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 5;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
const G=(c:string,i=2.2)=>new THREE.MeshStandardMaterial({color:"#101114",emissive:c,emissiveIntensity:i,roughness:0.6});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const WAVES = [
  { dir: [1, 0.25] as const, len: 4.6, amp: 0.21, steep: 0.62, cycles: 3 },
  { dir: [0.7, -0.7] as const, len: 2.5, amp: 0.11, steep: 0.5, cycles: 4 },
  { dir: [-0.35, 1] as const, len: 1.45, amp: 0.055, steep: 0.42, cycles: 5 },
];
function waveHeight(x: number, z: number, t: number, on: boolean): number {
  let y = 0;
  for (const w of WAVES) {
    const k = TAU / w.len, sp = (TAU * w.cycles) / LOOP; // 周期をループに合わせて量子化
    const d = Math.hypot(w.dir[0], w.dir[1]);
    const phz = k * ((w.dir[0] / d) * x + (w.dir[1] / d) * z) - sp * t;
    y += w.amp * (on ? Math.sin(phz) : Math.sin(phz) * 0.8);
  }
  return y;
}
const demo: Demo = {
  id: "gerstner-wave-displacement", still: 1.2,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 0.6, 0), keyIntensity: 2.4, env: 0.35, fogNear: 12, fogFar: 30 });
    S.scene.background = new THREE.Color("#8fb8cf");
    S.scene.fog = new THREE.Fog("#8fb8cf", 12, 30);
    const uniforms = { uTime: { value: 0 }, uOn: { value: 1 } };
    const seaMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        uniform float uTime; uniform float uOn;
        varying vec3 vN; varying vec3 vW; varying float vH;
        vec3 gerstner(vec2 p, vec2 dir, float len, float amp, float steep, float cycles, inout vec3 tang, inout vec3 binorm){
          float k = 6.28318 / len;
          float c = 6.28318 * cycles / (5.0 * k);
          vec2 d = normalize(dir);
          float f = k * (dot(d, p) - c * uTime);
          float a = steep / k;
          tang += vec3(-d.x*d.x*steep*sin(f), d.x*steep*cos(f), -d.x*d.y*steep*sin(f));
          binorm += vec3(-d.x*d.y*steep*sin(f), d.y*steep*cos(f), -d.y*d.y*steep*sin(f));
          return vec3(d.x*a*cos(f), amp*sin(f), d.y*a*cos(f));
        }
        void main(){
          vec3 pos = position;
          vec2 p = position.xz;
          vec3 tang = vec3(1.0,0.0,0.0), binorm = vec3(0.0,0.0,1.0);
          vec3 disp = vec3(0.0);
          disp += gerstner(p, vec2(1.0,0.25), 4.6, 0.21, 0.62*uOn, 3.0, tang, binorm);
          disp += gerstner(p, vec2(0.7,-0.7), 2.5, 0.11, 0.50*uOn, 4.0, tang, binorm);
          disp += gerstner(p, vec2(-0.35,1.0), 1.45, 0.055, 0.42*uOn, 5.0, tang, binorm);
          if(uOn < 0.5) disp.y *= 0.8;
          pos += disp;
          vH = disp.y;
          vN = normalize(cross(binorm, tang));
          vec4 w = modelMatrix * vec4(pos, 1.0); vW = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: `
        varying vec3 vN; varying vec3 vW; varying float vH;
        void main(){
          vec3 n = normalize(vN);
          vec3 V = normalize(cameraPosition - vW);
          vec3 deep = vec3(0.015,0.16,0.24), shallow = vec3(0.05,0.42,0.5);
          vec3 col = mix(deep, shallow, smoothstep(-0.3, 0.38, vH));
          float fres = pow(1.0 - max(dot(n, V), 0.0), 3.0);
          col = mix(col, vec3(0.55,0.72,0.82), fres * 0.65);
          vec3 L = normalize(vec3(-0.45,0.8,0.4));
          col += vec3(1.0,0.95,0.85) * pow(max(dot(reflect(-L,n),V),0.0), 90.0) * 0.9;
          float foam = smoothstep(0.27, 0.37, vH);
          col = mix(col, vec3(0.95), foam * 0.75);
          gl_FragColor = vec4(col, 1.0);
        }`,
    });
    const seaGeo = new THREE.PlaneGeometry(26, 18, 190, 130);
    seaGeo.rotateX(-Math.PI / 2);
    const sea = mesh(seaGeo, seaMat, 0, 0.25, -2);
    sea.castShadow = false; S.scene.add(sea);
    // ブイと岩、遠くの灯台
    const buoy = new THREE.Group();
    buoy.add(cyl(0.3, 0.42, 0.5, "#c9553e", 0, 0.1, 0), cyl(0.05, 0.05, 0.65, "#33373f", 0, 0.65, 0),
      sph(0.11, "#ffd9a0", 0, 1.05, 0, 0.3));
    (buoy.children[2] as THREE.Mesh).material = G("#ffb056", 2);
    buoy.position.set(0.9, 0.3, 0.6); S.scene.add(buoy);
    for (const [x, z, s] of [[-2.9, -1.2, 0.8], [-3.6, -0.4, 0.55], [3.4, -2.2, 0.7]] as const) {
      const rock = sph(s, "#4c5258", x, 0.1, z, 0.95); rock.scale.y = 0.62; S.scene.add(rock);
    }
    const light = new THREE.Group();
    light.add(cyl(0.22, 0.34, 1.9, "#e8e2d6", 0, 0.95, 0), cyl(0.24, 0.26, 0.4, "#c9553e", 0, 1.35, 0), cyl(0.16, 0.16, 0.3, "#33373f", 0, 2.05, 0));
    light.position.set(-4.6, 0.1, -5.2); S.scene.add(light);
    S.camera.fov = 38; S.camera.position.set(0.4, 2.3, 7.4); S.target.set(0, 0.55, -0.8);
    let crest = 0;
    return {
      update(t, on) {
        const tt = ph(t) * LOOP; // ループで位相を閉じる近似: 時刻を周期内に畳む
        uniforms.uTime.value = tt;
        uniforms.uOn.value = on ? 1 : 0;
        const h = waveHeight(0.9, 0.6, tt, on);
        crest = h;
        buoy.position.y = 0.32 + h;
        buoy.rotation.z = (waveHeight(1.5, 0.6, tt, on) - waveHeight(0.3, 0.6, tt, on)) * 0.55;
        buoy.rotation.x = (waveHeight(0.9, 1.2, tt, on) - waveHeight(0.9, 0.0, tt, on)) * 0.55;
      },
      hud(_t, on) {
        const steepSum = WAVES.reduce((a, w) => a + w.steep * w.amp * (TAU / w.len), 0);
        return { tag: on ? "波頭が尖るゲルストナー波" : "丸いサイン波のうねり",
          lines: [`波 3 本 · 急峻さ合計 ${fmt.num(on ? steepSum : 0)}`, `ブイの位置の波高 ${fmt.num(crest)} m`] };
      },
      select: [buoy],
    };
  },
};
export default demo;
