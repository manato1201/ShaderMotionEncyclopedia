/* 接地固定(フットロック)。トレッドミルを歩く人物で、着いた足はベルトと
   同じ速度で後ろへ流れ、滑らない。off は足がベルトの上で滑る。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 4;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
const G=(c:string,i=2.2)=>new THREE.MeshStandardMaterial({color:"#101114",emissive:c,emissiveIntensity:i,roughness:0.6});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const unitCyl=new THREE.CylinderGeometry(1,1,1,16);unitCyl.translate(0,0.5,0);
function segMesh(r:number,c:string,rough=0.75){const m=mesh(unitCyl,M(c,rough));m.scale.set(r,1,r);return m;}
const UP=new THREE.Vector3(0,1,0);
function setSeg(m:THREE.Mesh,a:THREE.Vector3,b:THREE.Vector3){
  const d=b.clone().sub(a);const len=Math.max(d.length(),1e-4);
  m.position.copy(a);m.scale.y=len;m.quaternion.setFromUnitVectors(UP,d.multiplyScalar(1/len));
}
function kneePos(h:THREE.Vector3,f:THREE.Vector3,l1:number,l2:number,dir=1){
  const d=f.clone().sub(h);let dist=d.length();const max=l1+l2-1e-4;
  if(dist>max){d.multiplyScalar(max/dist);dist=max;}
  const a=(l1*l1-l2*l2+dist*dist)/(2*dist);
  const hh=Math.sqrt(Math.max(l1*l1-a*a,0));
  const u=d.clone().normalize();
  const perp=new THREE.Vector3(-u.y,u.x,0).multiplyScalar(dir);
  return h.clone().addScaledVector(u,a).addScaledVector(perp,hh);
}

const demo: Demo = {
  id: "foot-contact-locking", still: 1,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    // トレッドミル
    const beltTexC = document.createElement("canvas"); beltTexC.width = 256; beltTexC.height = 64;
    const bg = beltTexC.getContext("2d")!;
    bg.fillStyle = "#26292f"; bg.fillRect(0, 0, 256, 64);
    bg.fillStyle = "#3d434c"; bg.fillRect(0, 0, 10, 64);
    bg.fillStyle = "#c9553e"; bg.fillRect(128, 0, 6, 64);
    const beltTex = new THREE.CanvasTexture(beltTexC);
    beltTex.wrapS = beltTex.wrapT = THREE.RepeatWrapping; beltTex.repeat.set(3, 1);
    beltTex.colorSpace = THREE.SRGBColorSpace;
    const belt = mesh(new THREE.BoxGeometry(4.4, 0.14, 1.15),
      new THREE.MeshStandardMaterial({ map: beltTex, roughness: 0.9 }), 0, 0.32, 0);
    S.scene.add(belt, box(4.7, 0.3, 1.35, "#33373f", 0, 0.15, 0, 0.6),
      box(0.1, 1.15, 0.1, "#3d434c", 2.15, 0.9, -0.55), box(0.1, 1.15, 0.1, "#3d434c", 2.15, 0.9, 0.55),
      box(0.12, 0.34, 1.2, "#22262c", 2.15, 1.55, 0, 0.5));
    const screen = mesh(new THREE.PlaneGeometry(0.95, 0.24), G("#3fd8c7", 1.2), 2.08, 1.56, 0);
    screen.rotation.y = -Math.PI / 2; screen.castShadow = false; S.scene.add(screen);
    // 人物(関節をセグメントでつなぐ)
    const skin = "#e0b48f", shirt = "#3e7a8a", pants = "#333a4a", shoe = "#ff6f61";
    const torso = sph(0.3, shirt, 0, 0, 0, 0.85); torso.scale.set(0.78, 1.15, 0.62); const head = sph(0.145, skin, 0, 0, 0, 0.55);
    head.scale.set(0.92, 1.12, 0.98);
    const cap = sph(0.15, "#c9553e", 0, 0, 0, 0.7); cap.scale.set(0.95, 0.62, 1);
    const thighL = segMesh(0.085, pants), shinL = segMesh(0.065, pants);
    const thighR = segMesh(0.085, pants), shinR = segMesh(0.065, pants);
    const armL = segMesh(0.055, shirt), foreL = segMesh(0.045, skin);
    const armR = segMesh(0.055, shirt), foreR = segMesh(0.045, skin);
    const footL = box(0.3, 0.09, 0.13, shoe, 0, 0, 0, 0.6), footR = box(0.3, 0.09, 0.13, shoe, 0, 0, 0, 0.6);
    const hipsM = sph(0.17, pants, 0, 0, 0, 0.8); hipsM.scale.set(1.05, 0.72, 0.85);
    S.scene.add(torso, head, cap, thighL, shinL, thighR, shinR, armL, foreL, armR, foreR, footL, footR, hipsM);
    // 接地の印: ベルト上の発光バー(着地したベルトの点と一緒に流れる)と足首の輪。
    // on ではバーと足が重なったまま流れ、off ではバーだけ先へ行って足が置いていかれる
    const beltMarks = [0, 1].map(() => {
      const m = mesh(new THREE.BoxGeometry(0.09, 0.02, 1.02), G("#3fd8c7", 2.4));
      m.castShadow = false;
      S.scene.add(m);
      return m;
    });
    const footRings = [0, 1].map(() => {
      const m = mesh(new THREE.TorusGeometry(0.17, 0.02, 10, 36), G("#ffb056", 2.2));
      m.rotation.x = Math.PI / 2;
      m.castShadow = false;
      S.scene.add(m);
      return m;
    });
    S.camera.fov = 36; S.camera.position.set(0.25, 1.5, 5.0); S.target.set(0, 1.08, 0);
    const BELT_Y = 0.39, STRIDE = 0.85, SPEED = 0.73; // m/s(接地足の後退速度と一致)
    let slip = 0, stance = "";
    // 足の軌道: 接地中はベルト速度で後退(on) / 滑って遅れる(off)、遊脚は弧を描いて前へ
    function footAt(u: number, on: boolean): { x: number; y: number; grounded: boolean } {
      const cyc = ((u % 1) + 1) % 1;
      if (cyc < 0.58) { // 接地
        const k = cyc / 0.58;
        const locked = lerp(STRIDE / 2, -STRIDE / 2, k);
        const sliding = lerp(STRIDE / 2, -STRIDE / 2, k * k * 0.55 + k * 0.2); // 後退が足りない=滑る
        return { x: on ? locked : sliding, y: BELT_Y, grounded: true };
      }
      const k = (cyc - 0.58) / 0.42;
      const from = on ? -STRIDE / 2 : lerp(STRIDE / 2, -STRIDE / 2, 0.75);
      return { x: lerp(from, STRIDE / 2, k * k * (3 - 2 * k)), y: BELT_Y + Math.sin(k * Math.PI) * 0.24, grounded: false };
    }
    return {
      update(t, on) {
        const p = ph(t); // 4秒で2歩(左右1周期)
        beltTex.offset.x = (p * 2) % 1; // 2タイル/ループで頭尾一致
        const bob = Math.abs(Math.sin(p * TAU * 2)) * 0.045;
        const hip = new THREE.Vector3(0, 1.32 + bob, 0);
        const lean = 0.07;
        const shoulder = new THREE.Vector3(lean, 1.86 + bob, 0);
        torso.position.copy(hip).lerp(shoulder, 0.52); torso.rotation.z = -lean;
        hipsM.position.copy(hip);
        head.position.set(shoulder.x + 0.05, shoulder.y + 0.27, 0);
        cap.position.set(head.position.x - 0.01, head.position.y + 0.07, 0);
        const legs = [
          { u: p * 2, z: 0.13, thigh: thighL, shin: shinL, foot: footL, name: "左" },
          { u: p * 2 + 0.5, z: -0.13, thigh: thighR, shin: shinR, foot: footR, name: "右" },
        ];
        slip = 0; stance = "";
        legs.forEach((leg, li) => {
          const f = footAt(leg.u, on);
          const ankle = new THREE.Vector3(f.x, f.y + 0.09, leg.z);
          const hipJ = new THREE.Vector3(hip.x, hip.y - 0.05, leg.z);
          const knee = kneePos(hipJ, ankle, 0.46, 0.46, 1);
          setSeg(leg.thigh, hipJ, knee); setSeg(leg.shin, knee, ankle);
          leg.foot.position.set(f.x + 0.06, f.y + 0.045, leg.z);
          leg.foot.rotation.z = f.grounded ? 0 : -0.35 * Math.sin(clamp(((((leg.u % 1) + 1) % 1) - 0.58) / 0.42) * Math.PI);
          // ベルトの印は「固定されていたら足があるはずの位置」をベルト速度で流れる
          const locked = footAt(leg.u, true);
          const mark = beltMarks[li]!;
          mark.visible = f.grounded;
          mark.position.set(locked.x + 0.06, BELT_Y + 0.012, leg.z);
          const ring = footRings[li]!;
          ring.visible = f.grounded;
          ring.position.set(f.x + 0.06, BELT_Y + 0.1, leg.z);
          if (f.grounded) {
            stance = leg.name;
            // 接地足のベルトに対する滑り速度
            slip = on ? 0 : (STRIDE * 0.25) / 1.16;
          }
        });
        const swing = Math.sin(p * TAU * 2) * 0.34;
        for (const [arm, fore, z, sgn] of [[armL, foreL, 0.24, 1], [armR, foreR, -0.24, -1]] as const) {
          const sh = new THREE.Vector3(shoulder.x, shoulder.y - 0.04, z);
          const el = new THREE.Vector3(sh.x + swing * sgn * 0.6, sh.y - 0.34, z);
          const hand = new THREE.Vector3(el.x + swing * sgn * 0.45 + 0.1, el.y - 0.26, z);
          setSeg(arm, sh, el); setSeg(fore, el, hand);
        }
      },
      hud(_t, on) {
        return { tag: on ? "接地した足はベルトと一緒に流れる" : "足がベルトの上で滑る",
          lines: [`ベルト速度 ${fmt.num(SPEED)} m/s · 歩幅 ${fmt.num(STRIDE)} m`,
                  `接地中 ${stance}足 · 滑り ${fmt.num(slip)} m/s`] };
      },
      select: [torso],
    };
  },
};
export default demo;
