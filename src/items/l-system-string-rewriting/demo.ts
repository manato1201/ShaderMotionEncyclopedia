/* Lシステムの枝分かれ。書き換え規則で世代を重ねるほど枝が増え、
   植物らしい木が育つ。off は枝のない一本の茎。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, rng, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 10;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const unitCyl=new THREE.CylinderGeometry(1,1,1,16);unitCyl.translate(0,0.5,0);
function segMesh(r:number,c:string,rough=0.75){const m=mesh(unitCyl,M(c,rough));m.scale.set(r,1,r);return m;}
const UP=new THREE.Vector3(0,1,0);
function setSeg(m:THREE.Mesh,a:THREE.Vector3,b:THREE.Vector3){
  const d=b.clone().sub(a);const len=Math.max(d.length(),1e-4);
  m.position.copy(a);m.scale.y=len;m.quaternion.setFromUnitVectors(UP,d.multiplyScalar(1/len));
}

const demo: Demo = {
  id: "l-system-string-rewriting", still: 7,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.8, 0) });
    S.scene.add(cyl(1.15, 1.35, 0.42, "#8a5a44", 0, 0.21, 0, 32), cyl(1.02, 1.02, 0.1, "#4c3a2a", 0, 0.44, 0, 32));
    type Branch = { m: THREE.Mesh; a: THREE.Vector3; b: THREE.Vector3; depth: number; leaf?: THREE.Mesh };
    const branches: Branch[] = [];
    const tree = new THREE.Group(); tree.position.y = 0.48; S.scene.add(tree);
    const rand = rng(11);
    const MAXD = 7;
    function grow(a: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) {
      const b = a.clone().addScaledVector(dir, len);
      const m = segMesh(rad, depth < 2 ? "#6b4a33" : "#5d6e3a");
      tree.add(m);
      const br: Branch = { m, a: a.clone(), b: b.clone(), depth };
      if (depth >= MAXD - 1) {
        const leaf = sph(0.13 + rand() * 0.08, depth % 2 ? "#5d9a4a" : "#74b45c", b.x, b.y, b.z, 0.9);
        leaf.scale.y = 0.75; tree.add(leaf); br.leaf = leaf;
      }
      branches.push(br);
      if (depth >= MAXD) return;
      const n = depth === 0 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const az = (i / n) * TAU + rand() * 1.4 + depth;
        const tilt = 0.42 + rand() * 0.3;
        const nd = dir.clone()
          .add(new THREE.Vector3(Math.cos(az) * tilt, 0.25, Math.sin(az) * tilt))
          .normalize();
        grow(b, nd, len * (0.74 + rand() * 0.1), Math.max(rad * 0.68, 0.012), depth + 1);
      }
    }
    grow(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.04, 1, 0).normalize(), 0.85, 0.11, 0);
    // off 用: 一本の茎と数枚の葉
    const stem = new THREE.Group(); stem.position.y = 0.48;
    const stemSeg = segMesh(0.045, "#5d8a4a");
    setSeg(stemSeg, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.12, 2.5, 0));
    stem.add(stemSeg);
    for (let i = 0; i < 5; i++) {
      const leaf = sph(0.24, "#6da856", (i % 2 ? 0.34 : -0.3), 0.7 + i * 0.42, 0, 0.9);
      leaf.scale.set(1.3, 0.4, 0.7); leaf.rotation.z = i % 2 ? -0.5 : 0.5; stem.add(leaf);
    }
    S.scene.add(stem);
    S.camera.fov = 36; S.camera.position.set(1.1, 2.5, 7.4); S.target.set(0, 2.0, 0);
    let visible = 0, gen = 0;
    return {
      update(t, on) {
        const p = ph(t);
        tree.visible = on; stem.visible = !on;
        tree.rotation.y = Math.sin(p * TAU) * 0.22;
        tree.rotation.z = Math.sin(p * TAU * 2) * 0.012; // 風の揺れ
        stem.rotation.z = Math.sin(p * TAU * 2) * 0.03;
        gen = on ? clamp(p < 0.82 ? p / 0.68 : 1 - (p - 0.82) / 0.18) * (MAXD + 1) : 0; // 末尾で縮んでループを閉じる
        visible = 0;
        for (const br of branches) {
          const k = smoothstep(br.depth, br.depth + 0.85, gen);
          br.m.visible = k > 0.01;
          if (br.m.visible) {
            visible++;
            setSeg(br.m, br.a, br.a.clone().lerp(br.b, Math.max(k, 0.02)));
            br.m.scale.x = br.m.scale.z = Math.max(0.012, 0.11 * 0.68 ** br.depth) * (0.4 + 0.6 * k);
          }
          if (br.leaf) {
            const lk = smoothstep(br.depth + 0.5, br.depth + 1.1, gen);
            br.leaf.visible = lk > 0.01;
            br.leaf.scale.setScalar(Math.max(lk, 0.01));
            br.leaf.scale.y *= 0.75;
          }
        }
      },
      hud(_t, on) {
        return { tag: on ? "世代を重ねて枝が増える" : "枝のない一本の茎",
          lines: [on ? `世代 ${fmt.num(Math.min(gen, MAXD + 1), 1)} / ${MAXD + 1} · 枝 ${visible} 本` : "枝 1 本",
                  "規則: 枝 → 枝+子枝2〜3本"] };
      },
      select: [tree],
    };
  },
};
export default demo;
