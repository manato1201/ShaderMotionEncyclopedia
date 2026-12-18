/* ソフトIK。伸び切る直前で肘の曲がりを残し、リンゴへ滑らかに届く腕。
   off は伸び切る瞬間に肘がカクッと真っ直ぐになる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, clamp, lerp } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 8;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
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
  id: "soft-ik-extension-falloff", still: 3,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.7, 0) });
    // 木とリンゴ
    const tree = new THREE.Group();
    tree.add(cyl(0.16, 0.26, 2.6, "#6b4a33", 0, 1.3, 0));
    for (const [x, y, z, r] of [[0, 3.3, 0, 1.15], [-0.8, 2.85, 0.2, 0.8], [0.8, 2.9, -0.2, 0.85]] as const)
      tree.add(sph(r, "#4d7d3c", x, y, z, 0.95));
    tree.position.set(1.95, 0, -0.5); S.scene.add(tree);
    const apple = sph(0.17, "#c0392b", 0.88, 2.42, 0.15, 0.35);
    S.scene.add(apple, cyl(0.02, 0.02, 0.22, "#4a6b3a", 0.88, 2.66, 0.15));
    // 人物(左)と腕
    const skin = "#e0b48f", shirt = "#e8a13c", pants = "#3c4a5a";
    const fig = new THREE.Group();
    const torsoM = sph(0.34, shirt, 0, 1.28, 0, 0.85); torsoM.scale.set(1.05, 1.4, 0.8);
    const head = sph(0.21, skin, 0.03, 2.02, 0, 0.55); head.scale.set(0.92, 1.12, 0.98);
    const hair = sph(0.225, "#3a2f28", 0, 2.1, -0.03, 0.9); hair.scale.set(0.96, 0.95, 1);
    fig.add(torsoM, head, hair,
      cyl(0.1, 0.085, 0.95, pants, -0.16, 0.48, 0), cyl(0.1, 0.085, 0.95, pants, 0.18, 0.48, 0),
      box(0.3, 0.09, 0.14, "#e8e2d6", -0.13, 0.05, 0.03), box(0.3, 0.09, 0.14, "#e8e2d6", 0.21, 0.05, 0.03));
    const armDown = cyl(0.07, 0.06, 0.78, shirt, -0.42, 1.25, 0); armDown.rotation.z = 0.22;
    fig.add(armDown);
    fig.position.set(-0.9, 0, 0.15);
    S.scene.add(fig);
    const upper = segMesh(0.085, shirt), fore = segMesh(0.065, skin);
    const hand = sph(0.11, skin, 0, 0, 0, 0.55);
    S.scene.add(upper, fore, hand);
    S.camera.fov = 34; S.camera.position.set(0.3, 2.0, 8.0); S.target.set(0.1, 1.75, 0);
    const L1 = 0.78, L2 = 0.74;
    const shoulder = new THREE.Vector3(-0.57, 1.62, 0.15);
    let reachRatio = 0, elbowDeg = 0;
    return {
      update(t, on) {
        const p = ph(t);
        // 目標(手の行き先)がリンゴへ近づいて戻る。最大到達は腕の長さの98%
        const k = 0.5 - 0.5 * Math.cos(p * TAU);
        const target = new THREE.Vector3(lerp(-0.2, 0.72, k), lerp(1.35, 2.38, k), 0.15); // 最大到達率98%
        const toT = target.clone().sub(shoulder);
        const dist = toT.length();
        const maxReach = L1 + L2;
        reachRatio = clamp(dist / maxReach);
        let effDist: number;
        if (on) {
          // ソフト: 伸び切り付近で実効距離を滑らかに圧縮し、肘の曲がりを残す
          const soft = 0.82;
          effDist = dist < maxReach * soft ? dist
            : maxReach * soft + (maxReach * 0.965 - maxReach * soft) * (1 - Math.exp(-(dist - maxReach * soft) / 0.22));
        } else {
          effDist = Math.min(dist, maxReach - 0.001); // 硬い上限で急に真っ直ぐ
        }
        const effTarget = shoulder.clone().addScaledVector(toT.normalize(), effDist);
        const elbow = kneePos(shoulder, effTarget, L1, L2, -1);
        setSeg(upper, shoulder, elbow); setSeg(fore, elbow, effTarget);
        hand.position.copy(effTarget);
        const v1 = shoulder.clone().sub(elbow).normalize();
        const v2 = effTarget.clone().sub(elbow).normalize();
        elbowDeg = (Math.acos(clamp(v1.dot(v2), -1, 1)) * 180) / Math.PI;
        apple.position.y = 2.42 + Math.sin(p * TAU * 3) * 0.02;
        fig.rotation.z = -k * 0.05; // 体も少し伸び上がる
      },
      hud(_t, on) {
        return { tag: on ? "伸び切る前に緩めて滑らかに届く" : "伸び切る瞬間にカクつく",
          lines: [`到達率 ${fmt.pct(reachRatio)} · 肘の内角 ${fmt.deg(elbowDeg)}`,
                  on ? "肘の曲がりが最後まで残る" : "肘が急に 180° へ"] };
      },
      select: [fig],
    };
  },
};
export default demo;
