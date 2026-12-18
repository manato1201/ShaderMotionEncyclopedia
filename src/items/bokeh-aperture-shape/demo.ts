/* ボケの絞り形状。夜の街で手前の街灯にピントが合い、背景の明かりが
   六角形のボケになる。off は円形のボケ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 6;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "bokeh-aperture-shape", still: 1.5,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.4, 0), keyIntensity: 0.7, env: 0.08, fogNear: 10, fogFar: 26 });
    S.scene.background = new THREE.Color("#0a1020");
    // 背景のビル群
    const rand = rng(7);
    for (let i = 0; i < 9; i++) {
      const bw = 1.1 + rand() * 1.3, bh = 2.2 + rand() * 3.4;
      S.scene.add(box(bw, bh, 0.8, i % 2 ? "#141b2c" : "#101625", -5.4 + i * 1.35, bh / 2, -5.2 - rand() * 1.6));
    }
    // 背景のボケ光点(円盤と六角形を重ねて切り替える)
    type Disc = { hex: THREE.Mesh; round: THREE.Mesh; r: number; seed: number };
    const discs: Disc[] = [];
    const cols = ["#ffb056", "#ffd9a0", "#9fd0f5", "#ff8a7a", "#c9e8ff"];
    for (let i = 0; i < 42; i++) {
      const x = -5.6 + rand() * 11.2, y = 0.35 + rand() * 3.9, z = -3.4 - rand() * 2.6;
      const r = 0.14 + rand() * 0.34;
      const c = cols[i % cols.length]!;
      const matHex = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.5, depthWrite: false });
      const matRound = matHex.clone();
      const hex = mesh(new THREE.CircleGeometry(r, 6), matHex, x, y, z);
      const round = mesh(new THREE.CircleGeometry(r, 40), matRound, x, y, z);
      hex.castShadow = round.castShadow = false; hex.receiveShadow = round.receiveShadow = false;
      hex.rotation.z = rand() * TAU;
      S.scene.add(hex, round);
      discs.push({ hex, round, r, seed: rand() * TAU });
    }
    // 手前の街灯(ピント面)とベンチ・人物の影
    const lamp = new THREE.Group();
    lamp.add(cyl(0.045, 0.06, 2.9, "#23272e", 0, 1.45, 0), cyl(0.16, 0.22, 0.14, "#23272e", 0, 3.08, 0));
    const bulb = sph(0.17, "#ffe6bb", 0, 2.88, 0, 0.3);
    (bulb.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#ffc978");
    (bulb.material as THREE.MeshStandardMaterial).emissiveIntensity = 3.2;
    lamp.add(bulb); lamp.position.set(-1.7, 0, 0.9); S.scene.add(lamp);
    const fig = S.props.figure("graphite"); fig.position.set(0.9, 0, 1.0); fig.rotation.y = -0.5;
    S.scene.add(fig, box(1.9, 0.09, 0.5, "#3d3227", 1.9, 0.48, 0.2), box(1.9, 0.4, 0.08, "#3d3227", 1.9, 0.85, -0.02),
      box(0.09, 0.45, 0.45, "#2a2d33", 1.15, 0.23, 0.2), box(0.09, 0.45, 0.45, "#2a2d33", 2.65, 0.23, 0.2));
    S.camera.fov = 36; S.camera.position.set(0.3, 1.9, 6.6); S.target.set(0, 1.55, -0.6);
    let scaleNow = 1;
    return {
      update(t, on) {
        // ピントの呼吸でボケの大きさがゆっくり変わる
        scaleNow = 1 + Math.sin(ph(t) * TAU) * 0.22;
        for (const d of discs) {
          const s = scaleNow * (1 + Math.sin(ph(t) * TAU * 2 + d.seed) * 0.05);
          d.hex.visible = on; d.round.visible = !on;
          d.hex.scale.setScalar(s); d.round.scale.setScalar(s);
          (d.hex.material as THREE.MeshBasicMaterial).opacity = 0.34 + 0.2 * Math.sin(ph(t) * TAU + d.seed) ** 2;
          (d.round.material as THREE.MeshBasicMaterial).opacity = (d.hex.material as THREE.MeshBasicMaterial).opacity;
        }
      },
      hud(_t, on) {
        const avg = discs.reduce((a, d) => a + d.r, 0) / discs.length;
        return { tag: on ? "六角形のボケ(絞り羽根 6 枚)" : "円形のボケ",
          lines: [`光点 ${discs.length} 個 · 平均半径 ${fmt.num(avg * scaleNow)} m`, `ピント呼吸 ×${fmt.num(scaleNow)}`] };
      },
      select: [lamp],
    };
  },
};
export default demo;
