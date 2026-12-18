/* 手続き的歩行の足配置。段差のある石の上を歩き、足が石の高さに合う
   位置へ置かれる。off は平地の高さのまま足が浮く・めり込む。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 8;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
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
  id: "procedural-gait-foot-placement", still: 2,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.2, 0) });
    // 段差のある石段(高さが不規則)。ベルトのように流れてループする
    const STEP_N = 9, STEP_W = 0.92;
    const heights = [0.34, 0.52, 0.44, 0.72, 0.6, 0.86, 0.68, 0.5, 0.4];
    const steps: THREE.Mesh[] = [];
    for (let i = 0; i < STEP_N; i++) {
      const st = box(STEP_W - 0.05, heights[i]!, 1.7, i % 2 ? "#8d939b" : "#7d848c", 0, heights[i]! / 2, 0, 0.95);
      S.scene.add(st); steps.push(st);
    }
    S.scene.add(box(10.5, 0.24, 2.3, "#4a4f56", 0, 0.12, 0, 0.8));
    // 人物
    const skin = "#e0b48f", shirt = "#a8543c", pants = "#3c4a5a", shoe = "#e8e2d6";
    const torso = sph(0.3, shirt, 0, 0, 0, 0.85); torso.scale.set(0.78, 1.15, 0.62); const head = sph(0.145, skin, 0, 0, 0, 0.55);
    head.scale.set(0.92, 1.12, 0.98);
    const thighL = segMesh(0.085, pants), shinL = segMesh(0.065, pants);
    const thighR = segMesh(0.085, pants), shinR = segMesh(0.065, pants);
    const armL = segMesh(0.055, shirt), foreL = segMesh(0.045, skin);
    const armR = segMesh(0.055, shirt), foreR = segMesh(0.045, skin);
    const footL = box(0.3, 0.09, 0.13, shoe, 0, 0, 0, 0.6), footR = box(0.3, 0.09, 0.13, shoe, 0, 0, 0, 0.6);
    const hipsM = sph(0.17, pants, 0, 0, 0, 0.8); hipsM.scale.set(1.05, 0.72, 0.85);
    S.scene.add(torso, head, thighL, shinL, thighR, shinR, armL, foreL, armR, foreR, footL, footR, hipsM);
    S.camera.fov = 34; S.camera.position.set(0.5, 2.0, 6.8); S.target.set(0, 1.25, 0);
    // 石の高さ: 位置x(流れに合わせて進む距離s)から引く
    const heightAt = (worldX: number, scroll: number) => {
      const idx = Math.floor((worldX + scroll) / STEP_W + STEP_N / 2);
      return heights[((idx % STEP_N) + STEP_N) % STEP_N]!;
    };
    let footYL = 0, footYR = 0, gap = 0;
    return {
      update(t, on) {
        const p = ph(t);
        const scroll = p * STEP_N * STEP_W; // 1ループで石9個ぶん流れる
        const total = STEP_N * STEP_W;
        steps.forEach((st, i) => {
          const x = (((i * STEP_W - scroll) % total) + total) % total;
          st.position.x = x - total / 2 + STEP_W / 2;
        });
        // 足の目標: 歩行周期で前後に振り、接地時は石の高さへ
        const gait = p * 4; // 4歩/ループ(左右各2周期)
        const footTarget = (u: number) => {
          const cyc = ((u % 1) + 1) % 1;
          const stride = 1.2; // 接地足の後退速度が石の流れ(1.04 m/s)と一致
          if (cyc < 0.58) {
            const k = cyc / 0.58;
            return { x: lerp(stride / 2, -stride / 2, k), lift: 0, grounded: true };
          }
          const k = (cyc - 0.58) / 0.42;
          return { x: lerp(-stride / 2, stride / 2, k * k * (3 - 2 * k)), lift: Math.sin(k * Math.PI) * 0.3, grounded: false };
        };
        const fL = footTarget(gait), fR = footTarget(gait + 0.5);
        const groundL = heightAt(fL.x, scroll), groundR = heightAt(fR.x, scroll);
        const flatY = 0.58;
        footYL = (on ? groundL : flatY) + fL.lift;
        footYR = (on ? groundR : flatY) + fR.lift;
        gap = Math.max(Math.abs((on ? groundL : flatY) - groundL), Math.abs((on ? groundR : flatY) - groundR));
        const hipY = 0.92 + (on ? (groundL + groundR) / 2 : flatY) + Math.abs(Math.sin(gait * TAU)) * 0.03;
        const hip = new THREE.Vector3(0, hipY, 0);
        const shoulder = new THREE.Vector3(0.09, hipY + 0.54, 0);
        torso.position.copy(hip).lerp(shoulder, 0.52); torso.rotation.z = -0.16;
        hipsM.position.copy(hip);
        head.position.set(shoulder.x + 0.05, shoulder.y + 0.27, 0);
        const legs = [
          { f: fL, y: footYL, z: 0.14, thigh: thighL, shin: shinL, foot: footL },
          { f: fR, y: footYR, z: -0.14, thigh: thighR, shin: shinR, foot: footR },
        ];
        for (const leg of legs) {
          const ankle = new THREE.Vector3(leg.f.x, leg.y + 0.09, leg.z);
          const hipJ = new THREE.Vector3(hip.x, hip.y - 0.04, leg.z);
          const knee = kneePos(hipJ, ankle, 0.52, 0.52, 1);
          setSeg(leg.thigh, hipJ, knee); setSeg(leg.shin, knee, ankle);
          leg.foot.position.set(leg.f.x + 0.06, leg.y + 0.045, leg.z);
          leg.foot.rotation.z = leg.f.grounded ? 0 : -0.3;
        }
        const swing = Math.sin(gait * TAU) * 0.3;
        for (const [arm, fore, z, sgn] of [[armL, foreL, 0.25, 1], [armR, foreR, -0.25, -1]] as const) {
          const sh = new THREE.Vector3(shoulder.x, shoulder.y - 0.04, z);
          const el = new THREE.Vector3(sh.x + swing * sgn * 0.6, sh.y - 0.34, z);
          const hand = new THREE.Vector3(el.x + swing * sgn * 0.4 + 0.08, el.y - 0.26, z);
          setSeg(arm, sh, el); setSeg(fore, el, hand);
        }
      },
      hud(_t, on) {
        return { tag: on ? "足が石の高さに合って置かれる" : "平地の高さで足が浮く・めり込む",
          lines: [`足の高さ 左 ${fmt.num(footYL)} m · 右 ${fmt.num(footYR)} m`,
                  on ? "地面とのずれ 0.00 m" : `地面とのずれ 最大 ${fmt.num(gap)} m`] };
      },
      select: [torso],
    };
  },
};
export default demo;
