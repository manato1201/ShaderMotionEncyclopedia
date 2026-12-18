/* 半球の環境光。野原の人物と球に、上からは空の青、下からは地面の茶が
   回り込む。off は一様な灰色の環境光。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import { createHemisphereAmbientMaterial } from "./three";
import type { Demo } from "../../demos/types";
const LOOP = 6;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const sph=(rad:number,c:string,x=0,y=0,z=0,r=0.6)=>mesh(new THREE.SphereGeometry(rad,36,24),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "hemisphere-ambient", still: 1.2,
  setup(S) {
    const studio = S.studio({ floor: "none", focus: new THREE.Vector3(0, 1.1, 0), env: 0.1, keyIntensity: 1.6 });
    S.scene.background = new THREE.Color("#a8cdea");
    S.scene.fog = new THREE.Fog("#a8cdea", 14, 34);
    // 草原と小道
    const ground = mesh(new THREE.CircleGeometry(16, 48), M("#6d9a52", 1), 0, 0, -3);
    ground.rotation.x = -Math.PI / 2; ground.castShadow = false; S.scene.add(ground);
    const path = box(1.5, 0.03, 9, "#b09a72", 0.2, 0.015, 0.5); S.scene.add(path);
    // 木と家
    const tree = new THREE.Group();
    tree.add(cyl(0.14, 0.22, 1.7, "#6b4a33", 0, 0.85, 0));
    for (const [x, y, z, r] of [[0, 2.35, 0, 1.05], [-0.7, 1.95, 0.2, 0.72], [0.72, 2.0, -0.15, 0.78]] as const)
      tree.add(sph(r, "#4d7d3c", x, y, z, 0.95));
    tree.position.set(-2.9, 0, -1.6); S.scene.add(tree);
    const house = new THREE.Group();
    house.add(box(2.2, 1.5, 1.8, "#e6dcc8", 0, 0.75, 0));
    const roof = mesh(new THREE.ConeGeometry(1.85, 0.95, 4), M("#a8543c", 0.9), 0, 1.98, 0);
    roof.rotation.y = Math.PI / 4; roof.scale.z = 0.82; house.add(roof);
    house.add(box(0.5, 0.9, 0.06, "#6b4a33", -0.4, 0.45, 0.93), box(0.55, 0.55, 0.06, "#9fd0f5", 0.55, 0.95, 0.93, 0.3));
    house.position.set(3.2, 0, -2.6); house.rotation.y = -0.35; S.scene.add(house);
    // 雲
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const cl = new THREE.Group();
      for (const [x, r] of [[0, 0.55], [0.55, 0.42], [-0.55, 0.4]] as const) {
        const puff = sph(r, "#ffffff", x, 0, 0, 1); puff.scale.y = 0.55; puff.castShadow = false; cl.add(puff);
      }
      cl.position.set(-4.5 + i * 4.2, 4.1 + (i % 2) * 0.5, -6.5);
      clouds.push(cl); S.scene.add(cl);
    }
    // 主役: 半球環境光の材質を着た人物と球・立方体
    const mat = studio.bind(createHemisphereAmbientMaterial({ base: "#e9e4da" }));
    const fig = S.props.figure("bone");
    fig.traverse((c) => { if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).material = mat; });
    fig.position.set(-0.55, 0, 0.6); fig.scale.setScalar(1.12);
    const ball = mesh(new THREE.SphereGeometry(0.5, 48, 32), mat, 0.85, 0.5, 0.75);
    const cube = mesh(new THREE.BoxGeometry(0.68, 0.68, 0.68), mat, 0.8, 0.34, -0.35);
    S.scene.add(fig, ball, cube);
    S.camera.fov = 36; S.camera.position.set(0.5, 2.1, 7.5); S.target.set(0, 1.2, 0);
    const u = mat.uniforms as Record<string, THREE.IUniform<number>>;
    return {
      update(t, on) {
        u.uOn!.value = on ? 1 : 0;
        fig.rotation.y = Math.sin(ph(t) * TAU) * 0.7;
        ball.rotation.y = ph(t) * TAU;
        cube.rotation.y = 0.4 + Math.sin(ph(t) * TAU) * 0.3;
        clouds.forEach((cl, i) => { cl.position.x = -4.5 + i * 4.2 + Math.sin(ph(t) * TAU + i * 2.1) * 0.55; });
      },
      hud(_t, on) {
        return { tag: on ? "空と地面の色が回り込む" : "一様な環境光",
          lines: [`環境光 ${fmt.num(u.uAmbientStrength!.value, 1)} · 空 #5ea9ff · 地面 #b06a35`,
                  on ? "上向き面=青 / 下向き面=茶" : "向きによらず同じ灰色"] };
      },
      select: [fig],
      uniforms: [
        { key: "uAmbientStrength", label: "環境光の強さ", min: 0, max: 3, step: 0.1, value: 2.6, digits: 1, apply: (v) => (u.uAmbientStrength!.value = v) },
      ],
    };
  },
};
export default demo;
