// ディスプレイスメントマッピング(displacement-mapping)
// 高さマップの値で頂点そのものを押し出して地形や凹凸を作る手法。法線だけを騙すバンプと違い、輪郭のシルエットまで変わるので、山の稜線や石壁の凹凸が本物らしくなる。細かい分割が前提。
// 高さ場は pnoise で時間方向に流し、cyc = fract(uTime / uLoop) の周期混合でループの頭と尻が一致する。
// uOn = 0 が比較の off「平らな板に色だけの模様」、1 が on「頂点が押し出された地形」。Three.js ShaderMaterial 用。
//== common ==

const float TAU = 6.28318530718;
float hash21(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float noise2(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hash21(i),hash21(i+vec2(1.0,0.0)),u.x),mix(hash21(i+vec2(0.0,1.0)),hash21(i+vec2(1.0,1.0)),u.x),u.y); }
float fbm2(vec2 p){ float v=0.0; float a=0.5; for(int i=0;i<4;i++){ v+=a*noise2(p); p=p*2.03+vec2(17.3,9.1); a*=0.5; } return v; }
float pnoise(vec2 p, vec2 shift, float cyc){ return mix(fbm2(p-shift*cyc), fbm2(p-shift*(cyc-1.0)), cyc); }
float voroEdge(vec2 p){ vec2 ip=floor(p); vec2 fp=fract(p); float f1=8.0; float f2=8.0;
  for(int j=-1;j<=1;j++){ for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j));
    vec2 o=vec2(hash21(ip+g),hash21(ip+g+vec2(19.19,7.7))); vec2 r=g+o-fp; float d=dot(r,r);
    if(d<f1){ f2=f1; f1=d; } else if(d<f2){ f2=d; } } }
  return sqrt(f2)-sqrt(f1); }

//== vertex ==
uniform float uTime; // @default 2.0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 0.55
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vWorld; varying float vDepth;
void main(){
  vUv = uv;
  float cyc = fract(uTime / uLoop);
  float onF = uOn; float amt = uAmount;
  vec3 pos = position;
  vec2 uvA = uv;

  float hgt = 1.0 - abs(pnoise(uvA * 5.0, vec2(0.6, 0.25), cyc) * 2.0 - 1.0); // 高さ場を時間で流す(ループ一致)
  hgt = hgt * hgt;
  float edgeFade = smoothstep(0.0, 0.18, uvA.x) * smoothstep(1.0, 0.82, uvA.x) * smoothstep(0.0, 0.18, uvA.y) * smoothstep(1.0, 0.82, uvA.y);
  pos.z += hgt * amt * onF * edgeFade;

  vec4 world = modelMatrix * vec4(pos, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}
//== fragment ==
uniform float uTime; // @default 2.0
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 0.55
uniform vec3 uColorA; // @default 0.247,0.42,0.31
uniform vec3 uColorB; // @default 0.553,0.576,0.608
uniform vec3 uColorC; // @default 0.933,0.949,0.961
uniform vec3 uLightDir; // @default -0.4,0.75,0.5
uniform vec3 uLightColor; // @default 1,1,1
uniform vec3 uSkyColor; // @default 0.2,0.25,0.3
uniform vec3 uGroundColor; // @default 0.02,0.02,0.02
uniform vec3 uFogColor; // @default 0.01,0.01,0.012
uniform float uFogNear; // @default 9
uniform float uFogFar; // @default 30
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vWorld; varying float vDepth;
void main(){
  vec2 uv = vUv;
  float cyc = fract(uTime / uLoop);
  float onF = uOn; float amt = uAmount;
  vec3 colA = uColorA; vec3 colB = uColorB; vec3 colC = uColorC;
  vec3 nrm = normalize(vNormalW);
  vec3 viewDir = normalize(cameraPosition - vWorld);
  vec3 lightDir = normalize(uLightDir);
  vec3 col = colA; float alpha = 1.0;

  float hgt = 1.0 - abs(pnoise(uv * 5.0, vec2(0.6, 0.25), cyc) * 2.0 - 1.0);
  hgt = hgt * hgt;
  float hx = 1.0 - abs(pnoise((uv + vec2(0.01, 0.0)) * 5.0, vec2(0.6, 0.25), cyc) * 2.0 - 1.0);
  float hy = 1.0 - abs(pnoise((uv + vec2(0.0, 0.01)) * 5.0, vec2(0.6, 0.25), cyc) * 2.0 - 1.0);
  float slope = clamp((abs(hx * hx - hgt) + abs(hy * hy - hgt)) * 14.0, 0.0, 1.0);
  vec3 ground = mix(colA, colB, clamp(slope * 1.2 + hgt * 0.35, 0.0, 1.0));
  ground = mix(ground, colC, smoothstep(0.62, 0.85, hgt) * (1.0 - slope * 0.6));
  float shade = clamp(0.55 + (hx * hx - hgt) * 6.0 + (hy * hy - hgt) * 4.0, 0.25, 1.25);
  col = ground * shade * (0.75 + 0.25 * fbm2(uv * 30.0));

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
