/* スクリーンスペース反射(SSR)。濡れた床にネオンと人物が映り込む
   夜の通り。off は映り込みのない乾いた床。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 5;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
const G=(c:string,i=2.2)=>new THREE.MeshStandardMaterial({color:"#101114",emissive:c,emissiveIntensity:i,roughness:0.6});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "ssr-screen-space-reflections", still: 1.4,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 1.2, 0), keyIntensity: 0.9, env: 0.12, fogNear: 12, fogFar: 30 });
    S.scene.background = new THREE.Color("#0b0e16");
    // 建物とネオン看板
    const signs: { m: THREE.Mesh; c: string }[] = [];
    const signDefs: [number, number, string][] = [[-3.1, 2.1, "#ff5f8a"], [-1.15, 2.6, "#3fd8c7"], [1.2, 2.3, "#ffb056"], [3.15, 2.8, "#9a8cff"]];
    for (let i = 0; i < 5; i++)
      S.scene.add(box(1.9, 4.4 + (i % 2), 0.9, "#161b26", -3.9 + i * 1.95, 2.2, -3.1));
    for (const [x, y, c] of signDefs) {
      const sign = mesh(new THREE.BoxGeometry(0.62, 1.7, 0.09), G(c, 2.6), x, y, -2.55);
      S.scene.add(sign); signs.push({ m: sign, c });
      for (let i = 0; i < 3; i++) S.scene.add(box(0.4, 0.09, 0.03, "#101114", x, y + 0.5 - i * 0.5, -2.49));
    }
    // 歩く人物(傘)
    const actor = new THREE.Group();
    const coat = sph(0.3, "#e8c84b", 0, 1.0, 0, 0.8); coat.scale.set(1.05, 1.5, 0.82);
    const head = sph(0.19, "#e0b48f", 0, 1.68, 0, 0.55); head.scale.set(0.92, 1.12, 0.98);
    const umbrella = mesh(new THREE.ConeGeometry(0.85, 0.34, 24), M("#c0392b", 0.6), 0.05, 2.12, 0);
    actor.add(coat, head, umbrella, cyl(0.025, 0.025, 0.75, "#33373f", 0.05, 1.72, 0),
      cyl(0.085, 0.07, 0.8, "#333a4a", -0.15, 0.42, 0), cyl(0.085, 0.07, 0.8, "#333a4a", 0.17, 0.42, 0));
    actor.position.set(-0.5, 0, -0.4);
    S.scene.add(actor);
    // 映り込み: 主役と看板を床下へ反転した複製(SSRの見え方)
    const mirror = new THREE.Group();
    const actorMirror = actor.clone(true);
    mirror.add(actorMirror);
    for (const s of signs) {
      const ms = s.m.clone();
      (ms.material as THREE.MeshStandardMaterial) = (s.m.material as THREE.MeshStandardMaterial).clone();
      mirror.add(ms);
    }
    mirror.scale.y = -1;
    S.scene.add(mirror);
    // 濡れた床(半透明で映り込みが透ける)
    const floorMat = new THREE.MeshStandardMaterial({
      color: "#141a24", roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.62,
    });
    const floor = mesh(new THREE.PlaneGeometry(15, 11), floorMat, 0, 0.01, 0.4);
    floor.rotation.x = -Math.PI / 2; floor.castShadow = false;
    S.scene.add(floor);
    // 雨粒の波紋
    const ripples: THREE.Mesh[] = [];
    for (let i = 0; i < 14; i++) {
      const r = mesh(new THREE.RingGeometry(0.92, 1.0, 40),
        new THREE.MeshBasicMaterial({ color: "#bfe0f2", transparent: true, opacity: 0.3, depthWrite: false }),
        -3.6 + ((i * 53) % 73) / 10, 0.03, -1.6 + ((i * 29) % 41) / 10);
      r.rotation.x = -Math.PI / 2; r.castShadow = r.receiveShadow = false;
      r.userData.seed = (i * 37 % 100) / 100;
      S.scene.add(r); ripples.push(r);
    }
    S.camera.fov = 38; S.camera.position.set(0.6, 1.65, 7.9); S.target.set(0, 0.85, -0.8);
    let reflect = 0;
    return {
      update(t, on) {
        const p = ph(t);
        actor.position.x = -0.5 + Math.sin(p * TAU) * 1.5;
        actor.position.y = Math.abs(Math.sin(p * TAU * 4)) * 0.05;
        actor.rotation.z = Math.sin(p * TAU * 4) * 0.03;
        reflect = on ? 0.85 : 0;
        mirror.visible = on;
        actorMirror.position.copy(actor.position);
        actorMirror.rotation.copy(actor.rotation);
        // 水面の揺れで映り込みがわずかに歪む
        mirror.position.x = Math.sin(p * TAU * 6) * 0.02;
        mirror.scale.x = 1 + Math.sin(p * TAU * 5) * 0.006;
        floorMat.opacity = on ? 0.6 : 1;
        floorMat.roughness = on ? 0.22 : 0.92;
        floorMat.color.set(on ? "#141a24" : "#2a2e36");
        for (const r of ripples) {
          const k = ((p * 2 + (r.userData.seed as number)) % 1);
          r.scale.setScalar(0.06 + k * 0.3);
          (r.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.4;
        }
      },
      hud(_t, on) {
        return { tag: on ? "濡れた床にネオンと人物が映る" : "乾いた床・映り込みなし",
          lines: [`反射の強さ ${fmt.pct(reflect)} · 床の粗さ ${fmt.num(floorMat.roughness)}`,
                  on ? "画面内の色を映り込みに使う" : "SSR なし"] };
      },
      select: [actor],
    };
  },
};
export default demo;
