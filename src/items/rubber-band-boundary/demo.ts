/* 境界のゴム抵抗。リストを端より引っ張ると動きが重くなり、離すと
   弾んで戻る。off は端で急に止まる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 6;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "rubber-band-boundary", still: 2.75,   // 行き過ぎが最大(0.41m)で引っ張り保持される瞬間
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 2.0, 0) });
    const phone = new THREE.Group();
    phone.add(box(2.45, 4.35, 0.15, "#1c1f24", 0, 0, 0, 0.4));
    const screen = mesh(new THREE.PlaneGeometry(2.2, 4.08), M("#f2efe8", 0.6), 0, 0, 0.085);
    screen.castShadow = false; phone.add(screen);
    // スクロールする中身(ヘッダ+行)。クリップの代わりに画面の上下に隠し板
    const content = new THREE.Group();
    content.add(box(2.2, 0.62, 0.03, "#3e7a8a", 0, 1.72, 0.1, 0.6));
    const rowCols = ["#c9553e", "#e8a13c", "#5d9a6e", "#3e7a8a", "#7a6ea8", "#c9553e", "#e8a13c"];
    for (let i = 0; i < 7; i++) {
      const y = 1.05 - i * 0.56;
      content.add(box(2.0, 0.46, 0.03, "#ffffff", 0, y, 0.1, 0.65),
        sph(0.13, rowCols[i]!, -0.78, y, 0.13, 0.6),
        box(1.15, 0.1, 0.03, "#4a4f56", 0.12, y + 0.09, 0.12, 0.7),
        box(0.85, 0.08, 0.03, "#b9bec6", -0.03, y - 0.11, 0.12, 0.7));
    }
    phone.add(content);
    const maskTop = box(2.5, 0.5, 0.06, "#1c1f24", 0, 2.28, 0.1, 0.4);
    const maskBot = box(2.5, 0.5, 0.06, "#1c1f24", 0, -2.28, 0.1, 0.4);
    phone.add(maskTop, maskBot);
    const finger = sph(0.17, "#e8b48f", 0.45, 0.4, 0.45, 0.55);
    finger.scale.set(0.85, 1.25, 0.85); phone.add(finger);
    // 行き過ぎた余白を埋める伸縮バンド(端を越えた分だけ伸びる)
    const band = mesh(new THREE.PlaneGeometry(2.2, 1),
      new THREE.MeshBasicMaterial({ color: "#3e7a8a", transparent: true, opacity: 0.38, depthWrite: false }),
      0, 1.5, 0.095);
    band.castShadow = false; band.visible = false; phone.add(band);
    // 指の残像(引っ張った軌跡)
    const fingerGhosts = [0, 1, 2].map((i) => {
      const g = mesh(new THREE.SphereGeometry(0.15 - i * 0.02, 20, 14),
        new THREE.MeshBasicMaterial({ color: "#ffb056", transparent: true, opacity: 0.34 - i * 0.09, depthWrite: false }),
        0.45, 0.4, 0.44);
      g.castShadow = false; phone.add(g); return g;
    });
    phone.position.set(0, 2.25, 0);
    S.scene.add(phone);
    S.camera.fov = 34; S.camera.position.set(0.65, 2.7, 6.4); S.target.set(0, 2.3, 0);
    let over = 0, ratio = 1;
    return {
      update(t, on) {
        const p = ph(t);
        // 引っ張り量: 0→1.5(端を越える)→離して戻る
        const pull = p < 0.42 ? smoothstep(0.05, 0.42, p) * 1.5
          : p < 0.52 ? 1.5
          : 1.5 * (1 - smoothstep(0.52, 0.78, p)) + Math.sin(clamp((p - 0.52) / 0.4) * Math.PI * 3) * 0.05 * (1 - clamp((p - 0.52) / 0.4));
        const LIMIT = 0.55; // 通常スクロールの端
        let offset: number;
        if (pull <= LIMIT) { offset = pull; ratio = 1; }
        else if (on) {
          // ゴム抵抗: 越えた分は sqrt で重くなる
          offset = LIMIT + Math.sqrt(pull - LIMIT) * 0.42;
          ratio = 0.42 / (2 * Math.sqrt(Math.max(pull - LIMIT, 0.01)));
        } else {
          offset = LIMIT; ratio = 0; // 硬く止まる
        }
        over = Math.max(offset - LIMIT, 0);
        content.position.y = -offset;
        finger.position.y = lerp(0.9, 0.9 - Math.min(pull, 1.5) * 0.85, 1);
        finger.position.z = p > 0.5 && p < 0.85 ? 0.62 : 0.42;
        // バンドは限界位置のヘッダ上端(1.48)から現在の上端まで伸びる
        band.visible = on && over > 0.02;
        band.scale.y = Math.max(over, 0.001);
        band.position.y = (1.48 + (2.03 - offset)) / 2;
        fingerGhosts.forEach((g, i) => {
          g.position.y = finger.position.y + 0.34 * (i + 1) * Math.min(pull, 1);
          g.visible = pull > 0.25 && p < 0.85;
        });
      },
      hud(_t, on) {
        return { tag: on ? "端を越えると重くなり、離すと戻る" : "端で急に止まる",
          lines: [`行き過ぎ ${fmt.num(over)} m · 追従率 ${fmt.pct(clamp(ratio))}`,
                  on ? "抵抗が行き止まりを伝える" : "止まった理由が伝わりにくい"] };
      },
      select: [phone],
    };
  },
};
export default demo;
