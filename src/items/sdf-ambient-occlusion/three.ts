/* 隅や窪みが暗くなる環境遮蔽=AO(Three.js)
   部屋の隅に積んだ木箱と樽、球の実景。各頂点から周りの物までの距離(距離場)を
   調べ、物に近い所・隅に近い所ほど環境光が届かないとして暗くする。
   on では接地部や箱同士の隙間が締まって見え、off では隅まで一様に明るく浮いて見える。 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const LOOP = 6;

export type SdfAo = {
  group: THREE.Group;
  state: { darkest: number };
  update(t: number, on: boolean): void;
};

type Occluder = { center: THREE.Vector3; radius: number };

export function createSdfAo(): SdfAo {
  const group = new THREE.Group();
  const state = { darkest: 1 };

  // 部屋の隅(背面と左の壁、床)
  const wallMat = new THREE.MeshStandardMaterial({ color: "#b8b0a0", roughness: 0.95 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.4, 48, 28), wallMat);
  backWall.position.set(0, 2.2, -1.7);
  backWall.receiveShadow = true;
  group.add(backWall);
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.4, 36, 28), wallMat.clone());
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-2.7, 2.2, 0.6);
  leftWall.receiveShadow = true;
  group.add(leftWall);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 6, 48, 36), wallMat.clone());
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.9);
  floor.receiveShadow = true;
  group.add(floor);

  // 積んだ木箱・樽・球(遮蔽物であり、AO を受ける側でもある)
  const crateMat = new THREE.MeshStandardMaterial({ color: "#9a7448", roughness: 0.85 });
  const crateMat2 = new THREE.MeshStandardMaterial({ color: "#7d5c38", roughness: 0.85 });
  const barrelMat = new THREE.MeshStandardMaterial({ color: "#6b4a30", roughness: 0.8 });
  const ballMat = new THREE.MeshStandardMaterial({ color: "#c95f4a", roughness: 0.5 });
  const objects: { mesh: THREE.Mesh; occluder: Occluder }[] = [];
  const addBox = (x: number, y: number, z: number, s: number, mat: THREE.Material, ry = 0): void => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(s, s, s, 5, 0.03), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    objects.push({ mesh, occluder: { center: new THREE.Vector3(x, y, z), radius: s * 0.62 } });
  };
  addBox(-1.55, 0.55, -0.95, 1.1, crateMat, 0.06);
  addBox(-1.5, 1.62, -1.0, 1.02, crateMat2, -0.1);
  addBox(-0.35, 0.42, -1.05, 0.84, crateMat2, 0.22);
  addBox(0.62, 0.34, -0.75, 0.68, crateMat, -0.18);
  addBox(-0.42, 1.18, -1.12, 0.66, crateMat, 0.4);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.05, 36, 12), barrelMat);
  barrel.position.set(1.55, 0.53, -0.85);
  barrel.castShadow = true;
  barrel.receiveShadow = true;
  group.add(barrel);
  objects.push({ mesh: barrel, occluder: { center: barrel.position.clone(), radius: 0.58 } });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.46, 44, 32), ballMat);
  ball.position.set(0.55, 0.46, 0.55);
  ball.castShadow = true;
  ball.receiveShadow = true;
  group.add(ball);
  objects.push({ mesh: ball, occluder: { center: ball.position.clone(), radius: 0.46 } });
  const ball2 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 36, 26),
    new THREE.MeshStandardMaterial({ color: "#3f7a8a", roughness: 0.5 }));
  ball2.position.set(-0.75, 0.3, 0.75);
  ball2.castShadow = true;
  ball2.receiveShadow = true;
  group.add(ball2);
  objects.push({ mesh: ball2, occluder: { center: ball2.position.clone(), radius: 0.3 } });

  // 各頂点の AO を距離場で焼く: 近い遮蔽物ほど、また隅(壁・床)に近いほど暗い
  const occluders = objects.map((o) => o.occluder);
  let darkest = 1;
  const bake = (mesh: THREE.Mesh, self: Occluder | null): void => {
    mesh.updateMatrixWorld(true);
    const geo = mesh.geometry;
    const pos = geo.attributes.position!;
    const colors = new Float32Array(pos.count * 3);
    const world = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      world.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      let ao = 1;
      for (const occ of occluders) {
        if (occ === self) continue;
        const d = world.distanceTo(occ.center) - occ.radius; // 表面までの距離
        ao *= 1 - 0.62 * Math.exp(-Math.max(d, 0) * 2.6);
      }
      // 壁と床の隅への近さ
      const corner =
        Math.exp(-Math.max(world.z + 1.7, 0) * 1.9) * 0.34 +
        Math.exp(-Math.max(world.x + 2.7, 0) * 1.9) * 0.3 +
        Math.exp(-Math.max(world.y, 0) * 2.4) * 0.34;
      ao *= 1 - Math.min(corner, 0.72);
      ao = Math.max(ao, 0.16);
      darkest = Math.min(darkest, ao);
      colors[i * 3] = ao; colors[i * 3 + 1] = ao; colors[i * 3 + 2] = ao;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  };
  bake(backWall, null);
  bake(leftWall, null);
  bake(floor, null);
  for (const o of objects) bake(o.mesh, o.occluder);
  state.darkest = darkest;

  const materials = [wallMat, leftWall.material, floor.material,
    crateMat, crateMat2, barrelMat, ballMat, ball2.material] as THREE.MeshStandardMaterial[];
  let lastOn: boolean | null = null;

  return {
    group,
    state,
    update(t, on) {
      const ph = ((t / LOOP) % 1 + 1) % 1;
      // 球が小さく転がって戻る(影と接地の締まりが見える)
      ball.position.x = 0.55 + Math.sin(ph * Math.PI * 2) * 0.3;
      ball.rotation.z = -Math.sin(ph * Math.PI * 2) * 0.65;
      if (on !== lastOn) {
        lastOn = on;
        for (const m of materials) {
          m.vertexColors = on;
          m.needsUpdate = true;
        }
      }
    },
  };
}
