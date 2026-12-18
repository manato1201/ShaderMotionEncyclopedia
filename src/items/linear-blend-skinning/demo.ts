/* 線形ブレンドスキニング。肘で曲がる腕の皮膚が、関節付近で二つの骨に
   引かれて滑らかに曲がる。off は境目で折れる硬い分割。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 5;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "linear-blend-skinning", still: 1.8,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.6, 0) });
    // 肩から手首までの連続した筒(皮膚)。頂点ごとに骨の重みを持つ
    const LEN = 3.1, RAD = 0.21;
    const geo = new THREE.CylinderGeometry(RAD * 0.78, RAD * 1.12, LEN, 28, 72, false);
    geo.rotateZ(Math.PI / 2); // x軸方向へ。+xが手首側
    const base = Float32Array.from(geo.attributes.position!.array as Float32Array);
    const skinMat = new THREE.MeshStandardMaterial({ color: "#e0b48f", roughness: 0.55 });
    const arm = mesh(geo, skinMat, 0, 1.75, 0);
    S.scene.add(arm);
    // 袖口(上腕側)と手
    const sleeve = cyl(0.27, 0.3, 0.55, "#3e7a8a", -1.38, 1.75, 0, 28);
    sleeve.rotation.z = Math.PI / 2; S.scene.add(sleeve);
    const shoulderBall = sph(0.34, "#3e7a8a", -1.72, 1.78, 0, 0.8);
    const torso = sph(0.52, "#3e7a8a", -2.0, 1.35, 0, 0.85); torso.scale.set(0.82, 1.45, 0.68);
    torso.rotation.z = 0.06;
    const head = sph(0.3, "#e0b48f", -1.95, 2.42, 0, 0.55); head.scale.set(0.92, 1.12, 0.98);
    const hair = sph(0.315, "#3a2f28", -2.06, 2.52, -0.03, 0.9); hair.scale.set(0.95, 0.95, 1);
    S.scene.add(shoulderBall, torso, head, hair);
    const hand = new THREE.Group();
    hand.add(sph(0.19, "#e0b48f", 0.1, 0, 0, 0.55));
    for (let i = 0; i < 4; i++) {
      const f = cyl(0.035, 0.04, 0.34, "#e0b48f", 0.36, -0.1 + i * 0.07, 0, 10);
      f.rotation.z = Math.PI / 2 - 0.25; hand.add(f);
    }
    S.scene.add(hand);
    // つかもうとするボール
    const ball = sph(0.3, "#c9553e", 1.95, 2.55, 0, 0.45);
    S.scene.add(ball, cyl(0.035, 0.035, 1.0, "#8a8f96", 1.95, 3.35, 0));
    S.camera.fov = 34; S.camera.position.set(0.2, 2.0, 7.0); S.target.set(-0.2, 1.7, 0);
    let elbowDeg = 0;
    return {
      update(t, on) {
        const p = ph(t);
        const bend = 0.25 + (0.5 + 0.5 * Math.sin(p * TAU - Math.PI / 2)) * 1.25; // 肘の曲がり rad
        elbowDeg = (bend * 180) / Math.PI;
        const pos = geo.attributes.position!.array as Float32Array;
        const elbowX = 0.1;
        for (let i = 0; i < pos.length; i += 3) {
          const x = base[i]!, y = base[i + 1]!, z = base[i + 2]!;
          // 重み: 肘を中心に滑らかに(on) / 境目で急変(off)
          const w = on ? smoothstep(elbowX - 0.55, elbowX + 0.55, x) : (x > elbowX ? 1 : 0);
          const a = bend * w;
          const dx = x - elbowX;
          const pinch = on ? 1 : 1 - Math.exp(-((x - elbowX) ** 2) / 0.004) * 0.45; // offは境目が潰れる
          pos[i] = elbowX + dx * Math.cos(a) - y * Math.sin(a);
          pos[i + 1] = (dx * Math.sin(a) + y * Math.cos(a)) * pinch;
          pos[i + 2] = z * pinch;
        }
        geo.attributes.position!.needsUpdate = true;
        geo.computeVertexNormals();
        // 手は手首の先に追従
        const wristX = LEN / 2;
        const dxw = wristX - elbowX;
        hand.position.set(elbowX + dxw * Math.cos(bend) + 0.12, 1.75 + dxw * Math.sin(bend), 0);
        hand.rotation.z = bend - 0.3;
        ball.position.y = 2.55 + Math.sin(p * TAU * 2) * 0.05;
      },
      hud(_t, on) {
        return { tag: on ? "関節付近が滑らかに曲がる" : "境目で折れて潰れる",
          lines: [`肘の角度 ${fmt.deg(elbowDeg)}`, on ? "重みは肘±0.55 mで滑らかに遷移" : "重みは境目で 0→1 に急変"] };
      },
      select: [arm],
    };
  },
};
export default demo;
