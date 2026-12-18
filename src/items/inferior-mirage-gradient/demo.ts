/* 下位蜃気楼。灼けた砂漠の道路の先に、空が映ったような水たまりが
   揺れて見える。off は乾いた路面だけ。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 8;

const M=(c:string,r=0.85,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const box=(w:number,h:number,d:number,c:string,x=0,y=0,z=0,r=0.85)=>mesh(new THREE.BoxGeometry(w,h,d),M(c,r),x,y,z);
const cyl=(r1:number,r2:number,h:number,c:string,x=0,y=0,z=0,seg=24)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg),M(c,0.8),x,y,z);
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "inferior-mirage-gradient", still: 2,
  setup(S) {
    S.studio({ floor: "none", focus: new THREE.Vector3(0, 0.8, -2), keyIntensity: 2.6, env: 0.2, fogNear: 16, fogFar: 42 });
    S.scene.background = new THREE.Color("#bfe0f2");
    S.scene.fog = new THREE.Fog("#cfdde8", 16, 42);
    // 砂漠と道路(奥へ伸びる)
    const sand = mesh(new THREE.PlaneGeometry(60, 46), M("#dfc493", 1), 0, -0.02, -12);
    sand.rotation.x = -Math.PI / 2; sand.castShadow = false; S.scene.add(sand);
    const road = mesh(new THREE.PlaneGeometry(3.4, 40), M("#3c3f45", 0.95), 0, 0.01, -12);
    road.rotation.x = -Math.PI / 2; road.castShadow = false; S.scene.add(road);
    for (let i = 0; i < 12; i++) S.scene.add(box(0.16, 0.02, 1.1, "#e8e2d6", 0, 0.03, 2.5 - i * 2.6));
    // 遠くの山とサボテン・標識
    for (const [x, z, w, h] of [[-9, -24, 13, 3.6], [7, -26, 16, 4.4], [0, -30, 20, 3.0]] as const) {
      const mt = mesh(new THREE.ConeGeometry(w / 2, h, 5), M("#9a8a76", 1), x, h / 2 - 0.2, z);
      mt.scale.z = 0.45; S.scene.add(mt);
    }
    const cactus = (x: number, z: number, s: number) => {
      const g = new THREE.Group();
      g.add(cyl(0.14, 0.17, 1.6, "#4d7d4a", 0, 0.8, 0),
        cyl(0.09, 0.09, 0.7, "#4d7d4a", 0.34, 1.05, 0), cyl(0.09, 0.09, 0.55, "#4d7d4a", -0.32, 0.9, 0),
        box(0.36, 0.14, 0.16, "#4d7d4a", 0.18, 0.78, 0), box(0.34, 0.14, 0.16, "#4d7d4a", -0.17, 0.66, 0));
      g.position.set(x, 0, z); g.scale.setScalar(s); return g;
    };
    S.scene.add(cactus(-3.1, -2.2, 1.15), cactus(3.6, -4.6, 0.9), cactus(-4.6, -7.5, 1.3));
    S.scene.add(cyl(0.04, 0.04, 2.0, "#5a5e64", 2.5, 1.0, -1.2), box(0.85, 0.55, 0.05, "#2e6e5e", 2.5, 1.95, -1.2, 0.6));
    // 遠くの車(陽炎で揺れる)
    const car = new THREE.Group();
    car.add(box(1.15, 0.42, 2.3, "#b84a3c", 0, 0.42, 0, 0.4), box(0.95, 0.4, 1.2, "#8a352a", 0, 0.8, -0.1, 0.4));
    for (const [x, z] of [[-0.55, 0.75], [0.55, 0.75], [-0.55, -0.75], [0.55, -0.75]] as const) {
      const wheel = cyl(0.24, 0.24, 0.14, "#1c1e22", x, 0.24, z, 20); wheel.rotation.z = Math.PI / 2; car.add(wheel);
    }
    car.position.set(0.75, 0, -11.5); S.scene.add(car);
    // 蜃気楼の「水面」: 空色の帯が路面の先で揺れる
    const mirageUniforms = { uTime: { value: 0 }, uOn: { value: 1 } };
    const mirage = mesh(new THREE.PlaneGeometry(3.3, 9.5), new THREE.ShaderMaterial({
      uniforms: mirageUniforms, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform float uTime; uniform float uOn; varying vec2 vUv;
        void main(){
          float wob = sin(vUv.y*30.0 + uTime*7.0686 + sin(vUv.x*22.0+uTime*3.1416)*2.2)*0.5+0.5;
          float edge = smoothstep(0.0,0.34,vUv.y) * smoothstep(1.0,0.72,vUv.y)
                     * smoothstep(0.0,0.16,vUv.x) * smoothstep(1.0,0.84,vUv.x);
          vec3 sky = mix(vec3(0.62,0.8,0.94), vec3(0.92,0.97,1.0), wob);
          float a = edge * (0.42 + wob*0.32) * uOn;
          gl_FragColor = vec4(sky, a);
        }`,
    }), 0, 0.045, -9.6);
    mirage.rotation.x = -Math.PI / 2; mirage.castShadow = mirage.receiveShadow = false;
    S.scene.add(mirage);
    S.camera.fov = 40; S.camera.position.set(0.9, 1.65, 5.6); S.target.set(0, 0.75, -6);
    let shimmer = 0;
    return {
      update(t, on) {
        mirageUniforms.uTime.value = ph(t) * LOOP;
        mirageUniforms.uOn.value = on ? 1 : 0;
        shimmer = on ? 0.5 + Math.sin(ph(t) * TAU * 7) * 0.5 : 0;
        car.position.y = on ? Math.sin(ph(t) * TAU * 9) * 0.035 : 0;
        car.scale.y = on ? 1 + Math.sin(ph(t) * TAU * 11) * 0.045 : 1;
        car.position.x = 0.75 + Math.sin(ph(t) * TAU) * 0.12;
      },
      hud(_t, on) {
        return { tag: on ? "路面の先に水たまりが見える" : "乾いた路面だけ",
          lines: [on ? `映り込みの揺れ ${fmt.pct(shimmer)} · 約 14 m 先` : "映り込みなし", "地表付近の熱い空気が光を曲げる"] };
      },
      select: [car],
    };
  },
};
export default demo;
