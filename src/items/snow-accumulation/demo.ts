import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, pingpong, rng, smoothstep } from "../../kit/math";
import { LOOP, createMaterial } from "./three";
import type { Demo } from "../../demos/types";
const demo: Demo = { id: "snow-accumulation", still: 4.0, setup(S) {
  const studio = S.studio({ floor: "plain", keyAzimuth: -40, keyElevation: 42, fogNear: 10, fogFar: 26, focus: new THREE.Vector3(0,1,0) });
  const snowMat = studio.bind(createMaterial());
  const groundMat = S.mat.matte("#3a3f36");
  const ground = new THREE.Mesh(new THREE.CircleGeometry(7.5, 48), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = 0.01; ground.receiveShadow = true; S.scene.add(ground);
  const wood = S.mat.matte("#5a4030"), wall = S.mat.matte("#8a7a68"), pine = S.mat.matte("#24402e");
  // 小屋: 壁と切妻屋根(屋根面に雪シェーダー)
  const house = new THREE.Group();
  const body = S.props.block(2.4, 1.5, 1.8, wall); house.add(body);
  for (const s of [-1, 1]) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 1.35), snowMat);
    roof.position.set(0, 1.82, s * 0.48); roof.rotation.x = s * 0.62; roof.castShadow = roof.receiveShadow = true; house.add(roof);
    const under = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 1.35), wood);
    under.position.set(0, 1.78, s * 0.48); under.rotation.x = s * 0.62; house.add(under);
  }
  const door = S.props.block(0.5, 0.95, 0.06, wood); door.position.set(-0.5, 0, 0.93); house.add(door);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.05), S.mat.glow("#ffb056", 1.6));
  win.position.set(0.55, 0.85, 0.93); house.add(win);
  house.position.set(-1.1, 0, -0.4); house.rotation.y = 0.35; S.scene.add(house);
  // 岩と松(天面に雪)
  for (const [x,z,s] of [[1.5,0.4,0.85],[2.3,-0.7,0.55],[0.9,-1.2,0.45]] as const) {
    const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 2), snowMat);
    rock.position.set(x, s * 0.45, z); rock.scale.y = 0.72; rock.castShadow = rock.receiveShadow = true; S.scene.add(rock);
  }
  const caps: THREE.Mesh[] = [];
  for (const [x,z,s] of [[-2.9,-1.3,1.15],[3.1,-1.6,1.35],[-3.4,0.5,0.85]] as const) {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.1,0.7,10), wood); trunk.position.y = 0.35; tree.add(trunk);
    for (let k = 0; k < 3; k++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.75 - k*0.18, 0.95, 20), pine);
      cone.position.y = 0.95 + k * 0.52; cone.castShadow = true; tree.add(cone);
    }
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.55, 20), S.mat.ceramic("#eef4fb"));
    cap.position.y = 2.28; tree.add(cap); caps.push(cap);
    tree.position.set(x, 0, z); tree.scale.setScalar(s); S.scene.add(tree);
  }
  // 降雪
  const N = 700, pos = new Float32Array(N * 3), seed = rng(7), base: number[][] = [];
  for (let i = 0; i < N; i++) base.push([(seed()-0.5)*10, seed()*5, (seed()-0.5)*7]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const flakes = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.045, transparent: true, opacity: 0.9 }));
  S.scene.add(flakes);
  S.camera.fov = 40; S.camera.position.set(0.4, 2.3, 6.6); S.target.set(0, 1.05, -0.3);
  const amountAt = (t: number) => smoothstep(0.05, 0.5, pingpong(phase(t, LOOP)));
  return { update(t, on) {
      const a = on ? amountAt(t) : 0;
      snowMat.uniforms.uTime!.value = t; snowMat.uniforms.uOn!.value = on ? 1 : 0; snowMat.uniforms.uAmount!.value = a;
      (snowMat.uniforms.uCamPos!.value as THREE.Vector3).copy(S.camera.position);
      flakes.visible = on;
      for (const cap of caps) cap.scale.set(0.2 + a * 0.9, 0.2 + a * 0.9, 0.2 + a * 0.9);
      groundMat.color.set("#3a3f36").lerp(new THREE.Color("#aebfd2"), a);
      for (let i = 0; i < N; i++) { const b = base[i]!;
        pos[i*3] = b[0]! + Math.sin(t * 0.9 + i) * 0.18;
        pos[i*3+1] = 5 - ((b[1]! + t * 0.55) % 5);
        pos[i*3+2] = b[2]!; }
      geo.attributes.position!.needsUpdate = true;
    },
    hud(t, on) { const a = on ? amountAt(t) : 0; return { tag: on ? "積雪(上向きの面に積もる)" : "雪なし", lines: [`積雪量 ${fmt.pct(a)} · 深さ ${fmt.num(a * 14, 1)}cm`, `降雪 ${on ? N : 0} 粒`] }; },
    select: [house] };
} };
export default demo;
