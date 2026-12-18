/* 水滴の表面張力。葉の上の歪んだ水滴が丸く戻り、近くの小滴を吸い寄せて
   合体する。off は平たく広がってしまう水。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp, smoothstep } from "../../kit/math";
import { createLiquid } from "../../kit/liquid";
import { hash1 } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 8;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "continuum-surface-force-tension", still: 3.2,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 0.9, 0), env: 0.5 });
    S.scene.background = new THREE.Color("#2a3f4a");
    // 大きな葉
    // 葉脈のある大きな葉(縁がわずかに反る)
    const canvas = document.createElement("canvas");
    canvas.width = 1024; canvas.height = 512;
    const g = canvas.getContext("2d")!;
    const fill = g.createLinearGradient(0, 0, 0, 512);
    fill.addColorStop(0, "#2f6a35"); fill.addColorStop(0.5, "#4d9048"); fill.addColorStop(1, "#2c6233");
    g.fillStyle = fill; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = hash1(i, 3) > 0.5 ? "rgba(190,220,120,0.07)" : "rgba(0,30,10,0.09)";
      g.beginPath(); g.arc(hash1(i, 1) * 1024, hash1(i, 2) * 512, 2 + hash1(i, 4) * 7, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = "rgba(196,222,140,0.75)"; g.lineCap = "round";
    g.lineWidth = 9; g.beginPath(); g.moveTo(0, 256); g.quadraticCurveTo(512, 244, 1024, 256); g.stroke();
    for (let i = 1; i < 10; i++) {
      for (const side of [-1, 1]) {
        g.lineWidth = 4.5 - i * 0.25;
        g.beginPath(); g.moveTo(i * 95, 252);
        g.quadraticCurveTo(i * 95 + 90, 256 + side * 90, i * 95 + 190, 256 + side * (215 - i * 8)); g.stroke();
      }
    }
    const veins = S.track(new THREE.CanvasTexture(canvas));
    veins.colorSpace = THREE.SRGBColorSpace; veins.anisotropy = 8;
    const leafGeo = new THREE.PlaneGeometry(5.3, 2.9, 90, 48);
    leafGeo.rotateX(-Math.PI / 2);
    const lp = leafGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < lp.count; i++) {
      const u = lp.getX(i) / 2.65, v = lp.getZ(i) / 1.45;
      const width = Math.max(1 - u * u, 0) ** 0.75 * (1 - 0.18 * u) * (1 + 0.025 * Math.sin(u * 40));
      const z = v * width * 1.45;
      const d = v * width;
      lp.setXYZ(i, lp.getX(i), 0.3 * d * d + 0.22 * u ** 4 - 0.035 * Math.exp(-d * d * 40), z);
    }
    leafGeo.computeVertexNormals();
    const leaf = mesh(leafGeo, new THREE.MeshStandardMaterial({ map: veins, roughness: 0.5, side: THREE.DoubleSide }), 0, 0.55, 0);
    leaf.receiveShadow = true;
    S.scene.add(leaf);
    S.scene.add(cyl(0.05, 0.09, 0.55, "#4a6b3a", -2.45, 0.35, 0.0));
    // 水滴: 近づくと面がつながる
    const water = createLiquid({ color: "#d6f2fb", deep: "#4f9bb5", blend: 0.14, clarity: 0.92, gloss: 320, floor: 0.555 });
    S.track(water.geometry);
    S.track(water.material);
    S.scene.add(water);
    // 小滴たち(吸い寄せられる)
    const main = new THREE.Vector3(-0.35, 1.05, 0.1);
    const satDefs: [number, number, number, number][] = [
      [0.75, 0.66, 0.55, 0.17], [1.25, 0.66, -0.35, 0.14], [-1.35, 0.66, 0.6, 0.13], [0.35, 0.65, -0.85, 0.11],
    ];
    const from = satDefs.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const at = new THREE.Vector3(), goal = new THREE.Vector3();
    S.camera.fov = 34; S.camera.position.set(0.6, 2.3, 6.2); S.target.set(0, 0.95, 0);
    let aspect = 1, merged = 0;
    return {
      update(t, on) {
        const raw = ph(t);
        const p = raw < 0.86 ? raw / 0.86 : 1 - (raw - 0.86) / 0.14; // 末尾で巻き戻してループを閉じる
        // 歪みが減衰しながら丸へ戻る(on)。off は平たく広がる
        const wob = Math.exp(-p * 5.5) * Math.sin(p * TAU * 5) * 0.34;
        const grow = 1 + smoothstep(0.55, 0.8, p) * 0.1; // 合体で少し大きく
        const size = new THREE.Vector3();
        if (on) {
          aspect = 0.88 + wob;
          size.set((1 - wob * 0.55) * grow, aspect * grow, (1 - wob * 0.3) * grow);
          main.y = 0.6 + 0.62 * aspect * grow * 0.92;
        } else {
          const spread = smoothstep(0.05, 0.7, p);
          aspect = lerp(0.88, 0.3, spread);
          size.set(lerp(1, 1.65, spread), aspect, lerp(1, 1.5, spread));
          main.y = 0.6 + 0.62 * aspect * 0.92;
        }
        // 本体は球を横に並べて、潰れ・伸びを形にする
        let n = 0;
        const r = 0.6, wide = (size.x + size.z) / 2;
        water.blob(n++, main.x, main.y, main.z, r * Math.min(wide, 1.05), size.y / Math.min(wide, 1.05));
        if (wide > 1.05)
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            water.blob(n++, main.x + Math.cos(a) * r * (size.x - 0.75), main.y, main.z + Math.sin(a) * r * (size.z - 0.75), r * 0.75, size.y * 1.3);
          }
        merged = 0;
        satDefs.forEach(([, , , sr], i) => {
          const begin = 0.3 + i * 0.13;
          const k = on ? smoothstep(begin, begin + 0.16, p) : 0;
          if (k >= 1) merged++;
          goal.set(main.x, main.y - 0.25, 0.1);
          at.lerpVectors(from[i]!, goal, k * k);
          if (k < 0.98) water.blob(n++, at.x, at.y, at.z, sr * (1 - k * 0.6), 0.85);
        });
        // 上から滴が落ちて合流(ループ頭で戻る)
        const fp = clamp(p / 0.24);
        if (p < 0.26) water.blob(n++, main.x, lerp(3.3, main.y + 0.45, fp * fp), main.z, 0.14, 1 + fp * 0.45);
        water.done(n);
      },
      hud(_t, on) {
        return { tag: on ? "表面張力で丸く戻る" : "張力なし:平たく広がる",
          lines: [`縦横比 ${fmt.num(aspect)} (球=1.00)`, on ? `合体した小滴 ${merged} / ${satDefs.length}` : "小滴は吸い寄せられない"] };
      },
      select: [leaf],
    };
  },
};
export default demo;
