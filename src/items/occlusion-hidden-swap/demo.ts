/* 遮蔽の裏で入れ替える出現。バスが横切る裏で赤い車が青いボートに替わり、
   切れ目が見えない。バスが中央を塞ぐ瞬間は、左端に車・右端にボートの残像を
   両端へ大きく出して「裏で替わった」前後を静止画でも読めるようにする。
   off は見えている場所で替わる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { clamp, lerp, smoothstep } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 10;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "occlusion-hidden-swap", still: 2.5,   // バスが中央で主役を完全に隠し、両端に車とボートの残像が出る瞬間
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.1, 0) });
    // 街並み
    for (let i = 0; i < 6; i++)
      S.scene.add(box(1.7, 2.4 + (i % 3) * 0.8, 0.8, ["#8a7a68", "#7a8a94", "#a88a6e"][i % 3]!, -5 + i * 2, 1.6, -3.4));
    S.scene.add(box(13, 0.06, 2.6, "#3c3f45", 0, 0.03, 0.7)); // 道路
    for (let i = 0; i < 7; i++) S.scene.add(box(0.7, 0.02, 0.14, "#e8e2d6", -4.8 + i * 1.6, 0.07, 0.7));
    // 入れ替わる主役: 赤い車 ↔ 青いボート(台の上)
    const car = new THREE.Group();
    car.add(box(2.0, 0.5, 0.95, "#c0392b", 0, 0.55, 0, 0.35), box(1.05, 0.46, 0.85, "#96281b", -0.1, 1.0, 0, 0.35),
      box(0.9, 0.34, 0.87, "#bfe0f2", -0.1, 1.02, 0, 0.2));
    for (const [x, z] of [[-0.68, 0.48], [0.68, 0.48], [-0.68, -0.48], [0.68, -0.48]] as const) {
      const w = cyl(0.27, 0.27, 0.14, "#1c1e22", x, 0.27, z, 22); w.rotation.x = Math.PI / 2; car.add(w);
    }
    car.position.set(0, 0.06, -0.55);
    const boat = new THREE.Group();
    const hull = box(2.1, 0.5, 0.9, "#2e6ea8", 0, 0.42, 0, 0.5); hull.scale.x = 1;
    boat.add(hull, box(1.7, 0.16, 0.72, "#e8e2d6", 0, 0.72, 0), cyl(0.035, 0.035, 1.7, "#6b4a33", 0, 1.55, 0));
    const sailShape = new THREE.Shape();
    sailShape.moveTo(0.06, 0); sailShape.lineTo(0.06, 1.55); sailShape.lineTo(0.95, 0.12); sailShape.closePath();
    const sail = mesh(new THREE.ShapeGeometry(sailShape),
      new THREE.MeshStandardMaterial({ color: "#f5f0e4", roughness: 0.9, side: THREE.DoubleSide }), 0, 0.78, 0);
    boat.add(sail);
    boat.position.set(0, 0.06, -0.55);
    S.scene.add(car, boat);
    // 遮蔽物: バス
    const bus = new THREE.Group();
    bus.add(box(3.2, 1.5, 1.05, "#e8a13c", 0, 1.22, 0, 0.5),
      box(3.22, 0.2, 1.07, "#c9553e", 0, 0.6, 0, 0.5),
      box(0.55, 1.15, 0.06, "#8a5a24", 1.18, 1.08, 0.54, 0.5));
    for (let i = 0; i < 4; i++)
      bus.add(box(0.58, 0.5, 0.06, "#2c3e50", -1.15 + i * 0.72, 1.58, 0.54, 0.25));
    for (const x of [-1.1, 1.1]) {
      const w = cyl(0.36, 0.36, 0.16, "#1c1e22", x, 0.36, 0.5, 24); w.rotation.x = Math.PI / 2; bus.add(w);
      const w2 = cyl(0.36, 0.36, 0.16, "#1c1e22", x, 0.36, -0.5, 24); w2.rotation.x = Math.PI / 2; bus.add(w2);
    }
    bus.position.set(-7, 0.06, 0.85);
    S.scene.add(bus);
    // 入れ替え前後の残像。バスが中心に来たとき、左端に車・右端にボートが
    // 半透明で覗き、「裏で替わった」ことが静止画でも読める
    const ghostOf = (src: THREE.Group, dx: number) => {
      const g = src.clone(true);
      const mats: THREE.MeshStandardMaterial[] = [];
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          const m = S.track((o.material as THREE.MeshStandardMaterial).clone());
          m.transparent = true; m.opacity = 0.6; m.depthWrite = false;
          o.material = m; o.castShadow = false;
          mats.push(m);
        }
      });
      g.position.set(dx, 0.06, -0.55);
      g.scale.setScalar(0.95);
      g.visible = false;
      S.scene.add(g);
      // 残像の足元の影円盤(浮いて見えないように)
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(1.15, 28),
        S.track(new THREE.MeshBasicMaterial({ color: "#101216", transparent: true, opacity: 0.35, depthWrite: false })),
      );
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(dx, 0.075, -0.55);
      disc.visible = false;
      S.scene.add(disc);
      return { group: g, mats, disc };
    };
    const carGhost = ghostOf(car, -2.7);
    const boatGhost = ghostOf(boat, 2.7);
    S.camera.fov = 37; S.camera.position.set(0.2, 1.95, 7.4); S.target.set(0, 1.12, -0.2);
    let cover = 0, swapped = false;
    return {
      update(t, on) {
        const p = ph(t);
        // バスは往復: 前半で右へ、後半で左へ戻る(2回遮蔽)
        const tri = p < 0.5 ? p * 2 : 2 - p * 2;
        const busX = lerp(-6.4, 6.4, smoothstep(0.08, 0.92, tri));
        bus.position.x = busX;
        // 主役の被覆率(バス幅3.2・主役幅2.1の重なり)
        cover = clamp((3.2 / 2 + 2.1 / 2 - Math.abs(busX)) / 2.1);
        // 入れ替え時刻: on は完全遮蔽の中心、off は見えている早い時刻
        const swapAt = on ? 0.5 : 0.22;
        swapped = tri > swapAt;
        // 往路で車→ボート、復路でボート→車(どちらも遮蔽の裏)
        const showBoat = swapped; // 往路で車→ボート、復路の遮蔽でボート→車
        car.visible = !showBoat; boat.visible = showBoat;
        const ghostOn = on && cover > 0.35;
        for (const gh of [carGhost, boatGhost]) {
          gh.group.visible = ghostOn;
          gh.disc.visible = ghostOn;
          for (const m of gh.mats) m.opacity = 0.25 + 0.45 * cover;
        }
        boat.rotation.z = Math.sin(p * Math.PI * 2 * 3) * 0.02;
      },
      hud(_t, on) {
        return { tag: on ? "バスの裏で車↔ボートが入れ替わる" : "見えている場所で替わる",
          lines: [`遮蔽率 ${fmt.pct(cover)}`, on ? "入れ替えは遮蔽率100%の瞬間" : "入れ替え時も主役が見えている"] };
      },
      select: [bus],
    };
  },
};
export default demo;
