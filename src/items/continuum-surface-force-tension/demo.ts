/* 水滴の表面張力。葉の上の歪んだ水滴が丸く戻り、近くの小滴を吸い寄せて
   合体する。off は平たく広がってしまう水。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 8;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "continuum-surface-force-tension", still: 3.2,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.9, 0), env: 0.5 });
    S.scene.background = new THREE.Color("#2a3f4a");
    // 大きな葉
    const leafShape = new THREE.Shape();
    leafShape.moveTo(-2.6, 0);
    leafShape.bezierCurveTo(-1.6, 1.5, 1.2, 1.7, 2.7, 0.15);
    leafShape.bezierCurveTo(1.2, -1.35, -1.6, -1.45, -2.6, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 40);
    const leaf = mesh(leafGeo, new THREE.MeshStandardMaterial({ color: "#3f7d44", roughness: 0.55, side: THREE.DoubleSide }), 0, 0.55, 0);
    leaf.rotation.x = -Math.PI / 2 + 0.1; leaf.rotation.z = 0.15;
    S.scene.add(leaf);
    const vein = box(5.0, 0.03, 0.06, "#2e5d33", 0, 0.58, 0.02); vein.rotation.y = -0.15; S.scene.add(vein);
    S.scene.add(cyl(0.05, 0.09, 0.55, "#4a6b3a", -2.2, 0.28, 0.35));
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: "#7fc4e8", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.58,
      clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6,
    });
    const main = mesh(new THREE.SphereGeometry(0.62, 48, 32), dropMat, -0.35, 1.05, 0.1);
    const hi = sph(0.09, "#ffffff", -0.62, 1.38, 0.55, 0.2);
    (hi.material as THREE.MeshStandardMaterial).emissive = new THREE.Color("#ffffff");
    (hi.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.7;
    S.scene.add(main, hi);
    // 小滴たち(吸い寄せられる)
    type Sat = { m: THREE.Mesh; from: THREE.Vector3; r: number; at: number };
    const sats: Sat[] = [];
    const satDefs: [number, number, number, number][] = [
      [0.75, 0.72, 0.55, 0.16], [1.25, 0.68, -0.35, 0.13], [-1.35, 0.7, 0.6, 0.12], [0.35, 0.66, -0.85, 0.1],
    ];
    satDefs.forEach(([x, y, z, r], i) => {
      const m = mesh(new THREE.SphereGeometry(r, 32, 20), dropMat, x, y, z);
      m.scale.y = 0.82; S.scene.add(m);
      sats.push({ m, from: new THREE.Vector3(x, y, z), r, at: 0.3 + i * 0.13 });
    });
    // 落ちてくる滴
    const falling = mesh(new THREE.SphereGeometry(0.14, 32, 20), dropMat, -0.35, 3.2, 0.1);
    S.scene.add(falling);
    S.camera.fov = 34; S.camera.position.set(0.6, 2.3, 6.2); S.target.set(0, 0.95, 0);
    let aspect = 1, merged = 0;
    return {
      update(t, on) {
        const raw = ph(t);
        const p = raw < 0.86 ? raw / 0.86 : 1 - (raw - 0.86) / 0.14; // 末尾で巻き戻してループを閉じる
        // 歪みが減衰しながら丸へ戻る(on)。off は平たく広がる
        const wob = Math.exp(-p * 5.5) * Math.sin(p * TAU * 5) * 0.34;
        const grow = 1 + smoothstep(0.55, 0.8, p) * 0.1; // 合体で少し大きく
        if (on) {
          aspect = 0.88 + wob;
          main.scale.set((1 - wob * 0.55) * grow, aspect * grow, (1 - wob * 0.3) * grow);
          main.position.y = 0.6 + 0.62 * aspect * grow * 0.92;
        } else {
          const spread = smoothstep(0.05, 0.7, p);
          aspect = lerp(0.88, 0.3, spread);
          main.scale.set(lerp(1, 1.65, spread), aspect, lerp(1, 1.5, spread));
          main.position.y = 0.6 + 0.62 * aspect * 0.92;
        }
        hi.position.set(main.position.x - 0.27 * main.scale.x, main.position.y + 0.34 * main.scale.y, 0.55);
        merged = 0;
        for (const s of sats) {
          const k = on ? smoothstep(s.at, s.at + 0.16, p) : 0;
          if (k >= 1) merged++;
          s.m.position.lerpVectors(s.from, new THREE.Vector3(main.position.x, main.position.y - 0.25, 0.1), k * k);
          const sc = 1 - k * 0.85;
          s.m.scale.set(sc, sc * 0.82, sc);
          s.m.visible = k < 0.98;
        }
        // 上から滴が落ちて合流(ループ頭で戻る)
        const fp = clamp(p / 0.24);
        falling.position.y = lerp(3.3, main.position.y + 0.45, fp * fp);
        falling.scale.set(1, 1 + fp * 0.45, 1);
        falling.visible = p < 0.26;
      },
      hud(_t, on) {
        return { tag: on ? "表面張力で丸く戻る" : "張力なし:平たく広がる",
          lines: [`縦横比 ${fmt.num(aspect)} (球=1.00)`, on ? `合体した小滴 ${merged} / ${sats.length}` : "小滴は吸い寄せられない"] };
      },
      select: [main],
    };
  },
};
export default demo;
