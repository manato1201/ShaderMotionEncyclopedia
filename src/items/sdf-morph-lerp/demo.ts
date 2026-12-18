/* 距離場モーフ。中央に大きく置いた中間形(球とトーラスが溶け合った形)が主役で、
   両脇に小さく始点の球と終点の立方体、背後にモーフ前後の残像を重ねる。
   off は補間せず形が重なって切り替わる。 */
import * as THREE from "three";
import { fmt } from "../../kit/hud";
import { TAU, pingpong } from "../../kit/math";
import type { Demo } from "../../demos/types";
const LOOP = 10;

function mesh(geo:THREE.BufferGeometry,mat:THREE.Material,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const ph=(t:number)=>((t/LOOP)%1+1)%1;

const demo: Demo = {
  id: "sdf-morph-lerp", still: 1.5,   // モーフ30%: 球が膨らんだままトーラスの穴が開きかけた中間形
  setup(S) {
    S.studio({ floor: "plain", focus: new THREE.Vector3(0, 1.7, 0) });
    const ped = S.props.pedestal(1.05, 0.5, "violet");
    S.scene.add(ped);
    const uniforms = { uMorph: { value: 0 }, uOn: { value: 1 }, uTime: { value: 0 }, uAlpha: { value: 1 } };
    const mat = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uMorph; uniform float uOn; uniform float uTime; uniform float uAlpha;
        varying vec2 vUv;
        float sdSphere(vec3 p, float r){ return length(p) - r; }
        float sdTorus(vec3 p, vec2 t){ vec2 q = vec2(length(p.xz) - t.x, p.y); return length(q) - t.y; }
        float sdBox(vec3 p, vec3 b){ vec3 q = abs(p) - b; return length(max(q,0.0)) + min(max(q.x,max(q.y,q.z)),0.0); }
        float scene(vec3 p){
          float a = sdSphere(p, 0.78);
          vec3 pt = vec3(p.x, p.y*0.42 - p.z*0.91, p.y*0.91 + p.z*0.42);
          float b = sdTorus(pt, vec2(0.72, 0.34));
          float c = sdBox(p, vec3(0.62));
          float morph = uMorph < 0.5 ? mix(a, b, uMorph*2.0) : mix(b, c, uMorph*2.0-1.0);
          // off: 補間せず、三つの形が重なったまま主役だけが入れ替わる
          float cross = min(a + uMorph*0.55, min(b + abs(uMorph-0.5)*1.1, c + (1.0-uMorph)*0.55));
          return mix(cross, morph, uOn);
        }
        vec3 normalAt(vec3 p){
          float e = 0.002;
          return normalize(vec3(
            scene(p+vec3(e,0,0)) - scene(p-vec3(e,0,0)),
            scene(p+vec3(0,e,0)) - scene(p-vec3(0,e,0)),
            scene(p+vec3(0,0,e)) - scene(p-vec3(0,0,e))));
        }
        void main(){
          vec2 uv = (vUv - 0.5) * 2.6;
          float ang = uTime * 0.5;
          mat3 rot = mat3(cos(ang),0.0,-sin(ang), 0.0,1.0,0.0, sin(ang),0.0,cos(ang));
          vec3 ro = rot * vec3(uv.x, uv.y, 3.4);
          vec3 rd = rot * normalize(vec3(0.0, 0.0, -1.0));
          float t = 0.0; bool hit = false; vec3 p = ro;
          for(int i=0;i<72;i++){
            p = ro + rd * t;
            float d = scene(p);
            if(d < 0.0015){ hit = true; break; }
            t += d * 0.9;
            if(t > 7.0) break;
          }
          if(!hit) discard;
          vec3 n = normalAt(p);
          vec3 L = normalize(vec3(-0.45, 0.8, 0.55));
          float dif = max(dot(n, L), 0.0);
          vec3 base = mix(vec3(0.08,0.55,0.68), vec3(0.5,0.36,0.92), uMorph);
          vec3 col = base * (0.32 + dif * 0.85);
          col += vec3(1.0) * pow(max(dot(reflect(-L,n), -rd),0.0), 42.0) * 0.55;
          float fres = pow(1.0 - max(dot(n, -rd),0.0), 3.0);
          col += vec3(0.55,0.85,0.95) * fres * 0.5;
          gl_FragColor = vec4(col, uAlpha);
        }`,
    });
    const quad = mesh(new THREE.PlaneGeometry(3.7, 3.7), mat, 0, 2.1, 0);
    quad.castShadow = quad.receiveShadow = false;
    S.scene.add(quad);
    // 両脇にモーフの始点(球)と終点(立方体)を小さく半透明で置く(主役は中央の中間形)
    const sideMats: THREE.ShaderMaterial[] = [];
    for (const [sx, morphValue] of [[-2.35, 0], [2.35, 1]] as const) {
      const sideMat = mat.clone();
      sideMat.uniforms.uMorph!.value = morphValue;
      sideMat.uniforms.uAlpha!.value = 0.55;
      sideMats.push(sideMat);
      const side = mesh(new THREE.PlaneGeometry(1.55, 1.55), sideMat, sx, 1.55, -0.7);
      side.castShadow = side.receiveShadow = false;
      S.scene.add(side);
      const sidePed = S.props.pedestal(0.5, 0.36, "violet");
      sidePed.position.x = sx;
      sidePed.position.z = -0.7;
      S.scene.add(sidePed);
    }
    // 中央の背後にモーフ前後(±0.16)の残像。溶け合う途中経過が静止画でも読める
    const ghostMats: { mat: THREE.ShaderMaterial; dm: number }[] = [];
    for (const [gx, dm] of [[-0.85, -0.16], [0.85, 0.16]] as const) {
      const ghostMat = mat.clone();
      ghostMat.uniforms.uAlpha!.value = 0.28;
      ghostMats.push({ mat: ghostMat, dm });
      const ghost = mesh(new THREE.PlaneGeometry(3.1, 3.1), ghostMat, gx, 2.02, -0.55);
      ghost.castShadow = ghost.receiveShadow = false;
      S.scene.add(ghost);
    }
    S.camera.fov = 34; S.camera.position.set(0.3, 2.1, 6.6); S.target.set(0, 1.85, 0);
    let morph = 0;
    return {
      update(t, on) {
        morph = pingpong(ph(t));
        uniforms.uMorph.value = morph;
        uniforms.uOn.value = on ? 1 : 0;
        // 回転は往復の揺れにして、中間形の穴や膨らみが正面から読める向きに保つ
        uniforms.uTime.value = Math.sin(ph(t) * TAU) * 0.55;
        for (const sideMat of sideMats) {
          sideMat.uniforms.uOn!.value = on ? 1 : 0;
          sideMat.uniforms.uTime!.value = uniforms.uTime.value;
        }
        for (const g of ghostMats) {
          g.mat.uniforms.uMorph!.value = Math.min(1, Math.max(0, morph + g.dm));
          g.mat.uniforms.uOn!.value = on ? 1 : 0;
          g.mat.uniforms.uTime!.value = uniforms.uTime.value;
        }
        quad.position.y = 2.1 + Math.sin(ph(t) * TAU * 2) * 0.05;
      },
      hud(_t, on) {
        const name = morph < 0.25 ? "球" : morph < 0.5 ? "球→トーラス" : morph < 0.75 ? "トーラス→立方体" : "立方体";
        return { tag: on ? "溶け合うように形が移る" : "形が重なって切り替わる",
          lines: [`モーフ ${fmt.pct(morph)} · ${name}`, on ? "距離場を補間" : "補間なし"] };
      },
      select: [ped],
    };
  },
};
export default demo;
