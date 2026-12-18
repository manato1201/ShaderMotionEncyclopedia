/* チェレンコフ放射。使用済み燃料プールの中で、燃料棒の周りが青く光り、
   高速粒子が青い円錐を引いて水の中を走る。比較の off は「光らないプール」。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { phase, rng } from "../../kit/math";
import { BETA, CHERENKOV_LOOP, CONE_ANGLE, coneMaterial } from "./three";
import type { Demo } from "../../demos/types";

const demo: Demo = {
  id: "cherenkov-radiation",
  still: 1.5,   // 3 本の粒子がすべて水中に見える瞬間
  setup(S) {
    S.studio({ floor: "plain", keyIntensity: 0.7, rim: 0.5, env: 0.1, fogNear: 7, fogFar: 20, focus: new THREE.Vector3(0, 1.3, 0) });

    // プールの水(半透明の大きな箱)と底
    const water = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 3.1, 3.4),
      new THREE.MeshPhysicalMaterial({ color: "#0a3d66", transparent: true, opacity: 0.20, roughness: 0.15 }),
    );
    water.position.set(0, 1.55, -0.7);
    S.scene.add(water);
    const poolFloor = S.props.block(7.6, 0.18, 3.4, S.mat.matte("#7fa8bd"));
    poolFloor.position.set(0, -0.18, -0.7);
    S.scene.add(poolFloor);
    // プールの内壁(タイル色)と水面、周囲のコンクリートデッキ。
    // 俯瞰で「水の入ったプール」だと読めるようにする
    const tileMat = S.mat.matte("#a8c8d4");
    const backWall = S.props.block(7.6, 3.1, 0.15, tileMat);
    backWall.position.set(0, 0, -2.45);
    const sideL = S.props.block(0.15, 3.1, 3.4, tileMat);
    sideL.position.set(-3.85, 0, -0.7);
    const sideR = sideL.clone();
    sideR.position.x = 3.85;
    S.scene.add(backWall, sideL, sideR);
    const surface = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 3.4),
      new THREE.MeshPhysicalMaterial({ color: "#3d9be0", transparent: true, opacity: 0.30, roughness: 0.08, depthWrite: false }),
    );
    surface.rotation.x = -Math.PI / 2;
    surface.position.set(0, 3.08, -0.7);
    S.scene.add(surface);
    const deckMat = S.mat.matte("#98a0a6");
    for (const [w, d, x, z] of [
      [8.8, 0.7, 0, 1.35], [8.8, 0.7, 0, -2.75],
      [0.7, 3.4, -4.2, -0.7], [0.7, 3.4, 4.2, -0.7],
    ] as const) {
      const deck = S.props.block(w, 0.22, d, deckMat);
      deck.position.set(x, 2.92, z);  // block の原点は底面
      S.scene.add(deck);
    }
    // プールへ降りる梯子の手すり(右端)
    const railMat = S.mat.metal("stone");
    for (const dx of [-0.22, 0.22]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 10), railMat);
      rail.position.set(3.45 + dx, 3.55, 0.75);
      S.scene.add(rail);
    }

    // 燃料棒の束。on では周囲が青く発光する
    const rodGlowMat = new THREE.MeshBasicMaterial({ color: "#2e7bff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const rodMat = S.mat.metal("stone");
    const rods: THREE.Mesh[] = [];
    for (let ix = 0; ix < 7; ix++) {
      for (let iz = 0; iz < 3; iz++) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.3, 16), rodMat);
        rod.position.set(-2.4 + ix * 0.8, 1.2, -1.5 + iz * 0.8);
        rod.castShadow = true;
        const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.3, 16, 1, true), rodGlowMat);
        halo.position.copy(rod.position);
        rods.push(halo);
        S.scene.add(rod, halo);
      }
    }
    // 青い光の溜まり(水面近く)
    const poolLight = new THREE.PointLight("#2e8bff", 0, 9, 1.6);
    poolLight.position.set(0, 2.2, 0.4);
    S.scene.add(poolLight);

    // 高速粒子: 明るい芯 + 後方へ開く円錐。3 本が斜めに走る
    const coneLen = 1.9;
    const coneGeo = new THREE.ConeGeometry(Math.tan(CONE_ANGLE) * coneLen, coneLen, 40, 1, true);
    coneGeo.translate(0, -coneLen / 2, 0); // 頂点を原点へ
    type Particle = { group: THREE.Group; mat: THREE.ShaderMaterial; from: THREE.Vector3; to: THREE.Vector3; offset: number };
    const particles: Particle[] = [];
    const paths: [THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(-3.2, 2.5, -0.2), new THREE.Vector3(3.2, 0.7, -0.2)],
      [new THREE.Vector3(-3.2, 0.8, -1.1), new THREE.Vector3(3.0, 2.6, -1.1)],
      [new THREE.Vector3(-2.6, 2.8, -1.8), new THREE.Vector3(3.3, 1.4, -1.8)],
    ];
    paths.forEach(([from, to], i) => {
      const group = new THREE.Group();
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), S.mat.glow("#cfeaff", 4));
      const mat = coneMaterial(0.85);
      const cone = new THREE.Mesh(coneGeo, mat);
      group.add(core, cone);
      // 円錐の軸(-Y)を進行方向の逆へ向ける
      const dir = to.clone().sub(from).normalize();
      group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      S.scene.add(group);
      particles.push({ group, mat, from, to, offset: i / 3 });
    });

    // 泡
    const rand = rng(77);
    const bubbles: THREE.Mesh[] = [];
    const bubbleGeo = new THREE.SphereGeometry(0.03, 12, 8);
    const bubbleMat = new THREE.MeshPhysicalMaterial({ color: "#bfe2ff", transparent: true, opacity: 0.5, roughness: 0.1 });
    for (let i = 0; i < 42; i++) {
      const b = new THREE.Mesh(bubbleGeo, bubbleMat);
      b.position.set(-3.4 + rand() * 6.8, rand() * 2.9, -2 + rand() * 2.4);
      b.userData.speed = 0.25 + rand() * 0.5;
      b.userData.x = b.position.x;
      b.userData.y = b.position.y;
      bubbles.push(b);
      S.scene.add(b);
    }

    S.camera.fov = 40;
    S.camera.position.set(2.4, 5.0, 5.6);
    S.target.set(0, 1.15, -0.7);

    return {
      update(t, on) {
        const u = phase(t, CHERENKOV_LOOP);
        rodGlowMat.opacity = on ? 0.46 + Math.sin(u * Math.PI * 4) * 0.07 : 0;
        poolLight.intensity = on ? 26 : 0;
        for (const p of particles) {
          const k = (u * 2 + p.offset) % 1;
          p.group.position.lerpVectors(p.from, p.to, k);
          p.group.visible = on;
          p.mat.uniforms.uOpacity!.value = 1.25 * Math.sin(k * Math.PI);
        }
        for (const b of bubbles) {
b.position.y = ((b.userData.y as number) + t * (b.userData.speed as number)) % 3 + 0.08;
          b.position.x = (b.userData.x as number) + Math.sin(t * 2 + b.position.z * 5) * 0.05;
        }
      },
      hud(t, on) {
        return {
          tag: on ? "プールが青く光り粒子が円錐を引く" : "光らないプール",
          lines: [
            `t ${fmt.sec(phase(t, CHERENKOV_LOOP) * CHERENKOV_LOOP)} / ${CHERENKOV_LOOP}s`,
            on ? `beta ${fmt.num(BETA, 2)}c · cone ${fmt.deg(CONE_ANGLE * 57.3)}` : "below threshold",
          ],
        };
      },
      select: rods.slice(0, 6),
    };
  },
};
export default demo;
