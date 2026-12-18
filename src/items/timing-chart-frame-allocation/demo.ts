/* タイミング配分。跳ねるボールは頂点付近で詰まり、落下で開く。
   残像の間隔がそのまま速度の配分になる。off は等速の上下。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 4;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "timing-chart-frame-allocation", still: 1,
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.4, 0) });
    S.scene.add(box(7.5, 0.18, 2.2, "#4a4f56", 0, 0.09, 0, 0.8));
    // 跳ねるボールと影
    const ballMat = new THREE.MeshStandardMaterial({ color: "#c9553e", roughness: 0.42 });
    const ball = mesh(new THREE.SphereGeometry(0.42, 40, 28), ballMat, -0.4, 1.6, 0);
    const stripe = mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 48), M("#f2efe8", 0.6), 0, 0, 0);
    ball.add(stripe);
    S.scene.add(ball);
    // 残像(等時間隔の過去位置)
    const ghosts: THREE.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const g = mesh(new THREE.SphereGeometry(0.42, 28, 20),
        new THREE.MeshStandardMaterial({ color: "#e88a6e", roughness: 0.6, transparent: true, opacity: 0.16 }),
        0, 0, -0.55);
      g.castShadow = false;
      S.scene.add(g); ghosts.push(g);
    }
    // 見守る人物とゴール
    const fig = S.props.figure("bone"); fig.position.set(2.3, 0.18, 0.3); fig.rotation.y = -0.7;
    S.scene.add(fig);
    S.scene.add(cyl(0.04, 0.04, 2.6, "#8a8f96", -2.6, 1.48, -0.4),
      box(0.95, 0.07, 0.07, "#8a8f96", -2.15, 2.72, -0.4));
    const hoop = mesh(new THREE.TorusGeometry(0.34, 0.03, 10, 40), M("#e8a13c", 0.4, 0.6), -1.75, 2.55, -0.4);
    hoop.rotation.x = Math.PI / 2; S.scene.add(hoop);
    S.camera.fov = 34; S.camera.position.set(0.4, 2.0, 6.8); S.target.set(0, 1.45, 0);
    const FLOOR = 0.6, TOP = 2.75;
    // 高さ: on は放物線(頂点で詰まる)、off は三角波(等速)
    const heightAt = (u: number, on: boolean) => {
      const cyc = ((u % 1) + 1) % 1;
      const tri = cyc < 0.5 ? cyc * 2 : 2 - cyc * 2;
      const para = 1 - (2 * cyc - 1) ** 2;
      return FLOOR + (TOP - FLOOR) * (on ? para : tri);
    };
    let speed = 0, spacing = 0;
    return {
      update(t, on) {
        const p = ph(t); // 4秒で2回跳ねる
        const u = p * 2;
        const y = heightAt(u, on);
        // 接地の潰れ
        const squash = Math.max(0, 1 - (y - FLOOR) / 0.22);
        ball.position.set(-0.4 + Math.sin(p * TAU) * 0.55, y - squash * 0.12, 0);
        ball.scale.set(1 + squash * 0.28, 1 - squash * 0.3, 1 + squash * 0.28);
        ball.rotation.z = -Math.sin(p * TAU) * 0.8;
        const dt = 0.045;
        speed = Math.abs(heightAt(u + dt, on) - heightAt(u - dt, on)) / (2 * dt * (LOOP / 2));
        ghosts.forEach((g, i) => {
          const gu = u - (i + 1) * 0.055;
          const gy = heightAt(gu, on);
          g.position.set(ball.position.x, gy, -0.55);
          (g.material as THREE.MeshStandardMaterial).opacity = 0.2 * (1 - i / ghosts.length);
          if (i === 0) spacing = Math.abs(y - gy);
        });
        fig.rotation.y = -0.7 + Math.sin(p * TAU * 2) * 0.08;
      },
      hud(_t, on) {
        return { tag: on ? "頂点で詰まり、落下で開く" : "等速の上下(配分なし)",
          lines: [`ボールの速度 ${fmt.num(speed)} m/s · 残像間隔 ${fmt.num(spacing)} m`,
                  on ? "同じコマ数でも詰まりで遅く見える" : "間隔が一定で機械的"] };
      },
      select: [ball],
    };
  },
};
export default demo;
