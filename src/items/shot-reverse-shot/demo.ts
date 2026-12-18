/* 切り返し(ショット・リバースショット)。会話する二人を、話す側と
   聞く側の肩越しに交互に映す。off は引きの固定画。 */
import * as THREE from "three";

import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 6;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
const G=(c:string,i=2.2)=>new THREE.MeshStandardMaterial({color:"#101114",emissive:c,emissiveIntensity:i,roughness:0.6});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

function person(shirt: string, hair: string, skin = "#e0b48f") {
  const g = new THREE.Group();
  const torso = sph(0.34, shirt, 0, 1.02, 0, 0.85); torso.scale.set(0.95, 1.2, 0.75);
  const head = sph(0.21, skin, 0, 1.72, 0, 0.55); head.scale.set(0.92, 1.12, 0.98);
  const hairM = sph(0.225, hair, 0, 1.8, -0.035, 0.9); hairM.scale.set(0.96, 0.95, 1);
  const nose = sph(0.045, skin, 0, 1.7, 0.2, 0.55);
  g.add(torso, head, hairM, nose);
  const armL = cyl(0.07, 0.06, 0.72, shirt, -0.42, 1.0, 0.12); armL.rotation.z = 0.5; armL.rotation.x = -0.7;
  const armR = cyl(0.07, 0.06, 0.72, shirt, 0.42, 1.0, 0.12); armR.rotation.z = -0.5; armR.rotation.x = -0.7;
  g.add(armL, armR, sph(0.075, skin, -0.24, 0.78, 0.42, 0.55), sph(0.075, skin, 0.24, 0.78, 0.42, 0.55));
  g.userData.head = head; g.userData.hair = hairM;
  return g;
}
const demo: Demo = {
  id: "shot-reverse-shot", still: 0.8,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.2, 0), env: 0.2 });
    // カフェのテーブルと椅子、窓
    S.scene.add(box(9, 4.6, 0.16, "#7a6a58", 0, 2.3, -2.8));
    const win = mesh(new THREE.PlaneGeometry(3.2, 2.4), G("#bfe0f2", 0.9), -2.2, 2.5, -2.7);
    win.castShadow = false; S.scene.add(win);
    const table = cyl(0.72, 0.72, 0.07, "#6b4a33", 0, 0.78, 0, 36);
    S.scene.add(table, cyl(0.05, 0.07, 0.75, "#33302c", 0, 0.38, 0));
    for (const [x, c] of [[-0.32, "#c9553e"], [0.34, "#3e7a8a"]] as const) {
      S.scene.add(cyl(0.09, 0.07, 0.13, c, x, 0.89, 0.18, 20));
    }
    const a = person("#c9553e", "#3a2f28"); // 左の話者
    a.position.set(-1.05, 0.12, 0); a.rotation.y = Math.PI / 2 - 0.18;
    const b = person("#3e7a8a", "#6e5638"); // 右の話者
    b.position.set(1.05, 0.12, 0); b.rotation.y = -Math.PI / 2 + 0.18;
    S.scene.add(a, b);
    for (const x of [-1.05, 1.05]) S.scene.add(box(0.62, 0.08, 0.62, "#4c3d2f", x, 0.52, 0), box(0.62, 0.85, 0.08, "#4c3d2f", x + (x < 0 ? -0.3 : 0.3), 0.95, 0));
    S.camera.fov = 38;
    let shot = 0;
    return {
      update(t, on) {
        const p = ph(t);
        shot = Math.floor(p * 4) % 4; // 1.5秒ごとに切り返し
        const aSpeaks = shot % 2 === 0;
        // 話す側は頭と手が動き、聞く側は頷く
        const talk = Math.sin(p * TAU * 12) * 0.035;
        const nod = Math.max(Math.sin(p * TAU * 4), 0) * 0.06;
        a.rotation.z = aSpeaks ? talk : 0; b.rotation.z = aSpeaks ? 0 : talk;
        (a.userData.head as THREE.Mesh).position.y = 1.72 + (aSpeaks ? Math.abs(talk) : -nod * 0.4);
        (b.userData.head as THREE.Mesh).position.y = 1.72 + (aSpeaks ? -nod * 0.4 : Math.abs(talk));
        if (on) {
          // 肩越し: 聞く側の肩の後ろから話す側を映す
          if (aSpeaks) { S.camera.position.set(1.85, 1.72, 1.15); S.target.set(-0.95, 1.55, 0); }
          else { S.camera.position.set(-1.85, 1.72, 1.15); S.target.set(0.95, 1.55, 0); }
        } else {
          S.camera.position.set(0.4, 1.9, 5.6); S.target.set(0, 1.25, 0);
        }
      },
      hud(_t, on) {
        const aSpeaks = shot % 2 === 0;
        return { tag: on ? "肩越しに切り返す会話" : "引きの固定画",
          lines: [on ? `ショット ${shot + 1} / 4 · ${aSpeaks ? "左" : "右"}が話す` : "視線の交わりが読めない",
                  "1.5 秒ごとに切り返し"] };
      },
      select: [a, b],
    };
  },
};
export default demo;
