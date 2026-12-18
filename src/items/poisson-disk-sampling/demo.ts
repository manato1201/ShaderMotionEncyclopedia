/* ポアソンディスク散布。草原に木と岩と花を、近づきすぎず格子にも
   ならない間隔で散らす。off は無作為で固まってしまう配置。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, rng } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 4;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

type Pt = { x: number; z: number };
function poissonPoints(n: number, minDist: number, radius: number, seed: number): Pt[] {
  const rand = rng(seed);
  const pts: Pt[] = [];
  let guard = 0;
  while (pts.length < n && guard++ < 20000) {
    const a = rand() * TAU, r = Math.sqrt(rand()) * radius;
    const p = { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.72 };
    if (pts.every((q) => Math.hypot(q.x - p.x, q.z - p.z) >= minDist)) pts.push(p);
  }
  return pts;
}
function minPairDist(pts: Pt[]): number {
  let m = Infinity;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++)
    m = Math.min(m, Math.hypot(pts[i]!.x - pts[j]!.x, pts[i]!.z - pts[j]!.z));
  return m;
}
const demo: Demo = {
  id: "poisson-disk-sampling", still: 1,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 0.8, 0), env: 0.25 });
    S.scene.background = new THREE.Color("#a8cdea");
    const ground = mesh(new THREE.CircleGeometry(9, 48), M("#6d9a52", 1), 0, 0, -1);
    ground.rotation.x = -Math.PI / 2; ground.castShadow = false; S.scene.add(ground);
    const N = 34, MIN_D = 0.92;
    const good = poissonPoints(N, MIN_D, 3.9, 5);
    const rand = rng(9);
    const bad: Pt[] = Array.from({ length: N }, () => {
      const a = rand() * TAU, r = Math.sqrt(rand()) * 3.9;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.72 };
    });
    const buildSet = (pts: Pt[]) => {
      const g = new THREE.Group();
      const r2 = rng(31);
      pts.forEach((p, i) => {
        const kind = i % 3;
        if (kind === 0) { // 木
          const tree = new THREE.Group();
          tree.add(cyl(0.06, 0.09, 0.75, "#6b4a33", 0, 0.37, 0));
          const crown = sph(0.42 + r2() * 0.16, i % 2 ? "#4d7d3c" : "#5d8f46", 0, 1.05, 0, 0.95);
          crown.scale.y = 1.15; tree.add(crown);
          tree.position.set(p.x, 0, p.z - 0.4); g.add(tree);
        } else if (kind === 1) { // 岩
          const rock = sph(0.24 + r2() * 0.14, "#8d939b", p.x, 0.13, p.z - 0.4, 0.95);
          rock.scale.y = 0.62; rock.rotation.y = r2() * TAU; g.add(rock);
        } else { // 花の株
          const bush = new THREE.Group();
          bush.add(sph(0.26, "#55854a", 0, 0.2, 0, 0.95));
          const cols = ["#f2c94c", "#e88ac0", "#ffffff", "#ff8a7a"];
          for (let k = 0; k < 6; k++)
            bush.add(sph(0.055, cols[(i + k) % 4]!, (r2() - 0.5) * 0.42, 0.36 + r2() * 0.12, (r2() - 0.5) * 0.42, 0.7));
          bush.position.set(p.x, 0, p.z - 0.4); g.add(bush);
        }
      });
      return g;
    };
    const goodSet = buildSet(good), badSet = buildSet(bad);
    S.scene.add(goodSet, badSet);
    // 蝶が舞う
    const butterfly = new THREE.Group();
    const wingL = box(0.36, 0.02, 0.24, "#f2a65a", -0.19, 0, 0, 0.7);
    const wingR = box(0.36, 0.02, 0.24, "#f2a65a", 0.19, 0, 0, 0.7);
    butterfly.add(wingL, wingR); S.scene.add(butterfly);
    S.camera.fov = 38; S.camera.position.set(0.4, 4.6, 7.6); S.target.set(0, 0.35, -0.7);
    const goodMin = minPairDist(good), badMin = minPairDist(bad);
    return {
      update(t, on) {
        goodSet.visible = on; badSet.visible = !on;
        const p = ph(t);
        butterfly.position.set(Math.sin(p * TAU) * 2.4, 1.7 + Math.sin(p * TAU * 3) * 0.25, -0.6 + Math.cos(p * TAU) * 1.3);
        S.camera.position.x = 0.4 + Math.sin(p * TAU) * 0.3;
        const flap = Math.sin(p * TAU * 14) * 0.85;
        wingL.rotation.z = flap; wingR.rotation.z = -flap;
        butterfly.rotation.y = -p * TAU;
      },
      hud(_t, on) {
        return { tag: on ? "近づきすぎない自然な散らばり" : "無作為:固まって重なる",
          lines: [`配置 ${N} 個 · 最小間隔 ${fmt.num(on ? goodMin : badMin)} m`,
                  on ? `保証する最小距離 ${fmt.num(MIN_D)} m` : "間隔の保証なし"] };
      },
      select: [goodSet],
    };
  },
};
export default demo;
