/* タップ起点の波紋。スマホ画面で触れたアイコンから波紋が広がり、
   近いアイコンから順に反応する。off は全部いっせいに光る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 5;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "causal-origin-emanation", still: 2.0,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.5, 0) });
    const phone = new THREE.Group();
    phone.add(box(2.5, 4.4, 0.16, "#1c1f24", 0, 0, 0, 0.4));
    const screen = mesh(new THREE.PlaneGeometry(2.26, 4.12), M("#20242e", 0.35), 0, 0, 0.09);
    screen.castShadow = false; phone.add(screen);
    phone.add(box(0.7, 0.07, 0.02, "#3a4048", 0, 1.92, 0.1));
    // アイコン格子
    const cols = ["#ff8a7a", "#ffb056", "#7fd8a4", "#6bb8e8", "#9a8cff", "#f2c94c", "#5fd0c7", "#e88ac0"];
    type Icon = { m: THREE.Mesh; x: number; y: number; dist: number };
    const icons: Icon[] = [];
    const tapX = -0.56, tapY = 0.72;
    for (let rIdx = 0; rIdx < 5; rIdx++) for (let cIdx = 0; cIdx < 4; cIdx++) {
      const x = -0.84 + cIdx * 0.56, y = 1.28 - rIdx * 0.56;
      const m = box(0.42, 0.42, 0.05, cols[(rIdx * 4 + cIdx) % cols.length]!, x, y, 0.12, 0.45);
      const dot = sph(0.07, "#ffffff", x, y, 0.16, 0.4); dot.scale.z = 0.4;
      phone.add(m, dot);
      icons.push({ m, x, y, dist: Math.hypot(x - tapX, y - tapY) });
    }
    phone.add(box(2.0, 0.5, 0.04, "#2c323c", 0, -1.72, 0.11, 0.5)); // ドック
    // 波紋の輪3本とタップの指先
    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const ring = mesh(new THREE.RingGeometry(0.96, 1.0, 64),
        new THREE.MeshBasicMaterial({ color: "#bfe9ff", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
        tapX, tapY, 0.17);
      ring.castShadow = ring.receiveShadow = false;
      phone.add(ring); rings.push(ring);
    }
    const finger = sph(0.17, "#e8b48f", tapX, tapY, 0.42, 0.55);
    finger.scale.set(0.85, 1.25, 0.85); phone.add(finger);
    phone.position.set(0, 2.25, 0); phone.rotation.x = -0.06;
    S.scene.add(phone);
    S.camera.fov = 34; S.camera.position.set(0.9, 2.5, 8.1); S.target.set(0, 2.15, 0);
    let radius = 0, lit = 0;
    return {
      update(t, on) {
        const p = ph(t);
        const tap = smoothstep(0.06, 0.16, p) * (1 - smoothstep(0.3, 0.45, p)); // 指が触れる
        finger.position.z = 0.42 - tap * 0.2;
        radius = on ? clamp((p - 0.14) / 0.62) * 2.6 : 0;
        rings.forEach((ring, i) => {
          const rr = Math.max(radius - i * 0.34, 0.001);
          ring.scale.setScalar(rr);
          (ring.material as THREE.MeshBasicMaterial).opacity = on ? clamp(1 - rr / 2.6) * 0.75 * (1 - smoothstep(0.86, 0.99, p)) : 0;
        });
        lit = 0;
        for (const ic of icons) {
          const wave = on
            ? Math.exp(-((radius - ic.dist) ** 2) / 0.08) * clamp((p - 0.14) / 0.1) * (1 - smoothstep(0.86, 0.99, p))
            : smoothstep(0.14, 0.22, p) * (1 - smoothstep(0.5, 0.75, p));
          if (wave > 0.35) lit++;
          const s = 1 + wave * 0.22;
          ic.m.scale.set(s, s, 1);
          ic.m.position.z = 0.12 + wave * 0.07;
          const mat = ic.m.material as THREE.MeshStandardMaterial;
          mat.emissive = new THREE.Color("#ffffff"); mat.emissiveIntensity = wave * 0.18;
        }
      },
      hud(_t, on) {
        return { tag: on ? "触れた場所から波紋が広がる" : "全部いっせいに光る",
          lines: [on ? `波紋半径 ${fmt.num(radius)} · 反応中 ${lit} 個` : `反応中 ${lit} 個(起点なし)`, "アイコン 20 個"] };
      },
      select: [phone],
    };
  },
};
export default demo;
