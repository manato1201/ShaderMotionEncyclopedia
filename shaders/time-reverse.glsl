// タイムリバース(time-reverse)
// 崩れた物が元通りに組み上がる時間の逆行。場面の時刻を進めてから逆向きに再生すると、破片が飛び戻り、倒れた塔が立ち直る。逆行の区間では動きの向きだけが反転し、速さの緩急も裏返る。
// 時間は phase = uTime / uLoop * 2π と cyc = fract(uTime / uLoop) で使い、係数は整数周期なのでループの頭と尻が一致する。
// uOn = 0 が比較の off「崩れたまま止まって瞬時に戻る」、1 が on「崩壊が逆再生で組み上がる」。Three.js ShaderMaterial 用。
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
uniform float uTime; // @default 5.5
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 3.0
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vWorld; varying float vDepth;
void main(){
  vUv = uv;
  float phase = uTime / uLoop * TAU;
  float cyc = fract(uTime / uLoop);
  float onF = uOn; float amt = uAmount;
  vec3 pos = position;
  vec2 uvA = uv;

  float tt = cyc * 8.0;
  float sOn = clamp(tt / 3.0, 0.0, 1.0);
  if (tt > 4.0) { sOn = clamp(1.0 - (tt - 4.0) / 3.0, 0.0, 1.0); }
  float sOff = clamp(tt / 3.0, 0.0, 1.0);
  if (tt > 7.5) { sOff = 0.0; }
  float s = mix(sOff, sOn, onF);
  pos.x += s * 1.2;
  pos.y += sin(3.14159 * s) * 0.4;

  vec4 world = modelMatrix * vec4(pos, 1.0);
  vWorld = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}
//== fragment ==
uniform float uTime; // @default 5.5
uniform float uLoop; // @default 8
uniform float uOn; // @default 1
uniform float uAmount; // @default 3.0
uniform vec3 uColorA; // @default 0.553,0.576,0.608
uniform vec3 uColorB; // @default 1.0,0.69,0.337
uniform vec3 uColorC; // @default 0.247,0.847,0.78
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
  float phase = uTime / uLoop * TAU;
  float cyc = fract(uTime / uLoop);
  float onF = uOn; float amt = uAmount;
  vec3 colA = uColorA; vec3 colB = uColorB; vec3 colC = uColorC;
  vec3 nrm = normalize(vNormalW);
  vec3 viewDir = normalize(cameraPosition - vWorld);
  vec3 lightDir = normalize(uLightDir);
  vec3 col = colA; float alpha = 1.0;

  float ndl = max(dot(nrm, lightDir), 0.0);
  col = mix(colA, colB, onF) * (0.4 + 0.6 * ndl) + colC * uv.y * 0.25;

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
