// 窓の霜(frost-window)
// 窓ガラスの縁から中央へ、枝分かれする霜の結晶が白く広がる表現。縁からの距離にノイズで揺らぎを加えたマスクで霜の到達範囲を決め、ボロノイの境界線を結晶の枝として重ねると、寒い朝の窓になる。
// 時間は phase = uTime / uLoop * 2π と cyc = fract(uTime / uLoop) で使い、係数は整数周期なのでループの頭と尻が一致する。
// uOn = 0 が比較の off「澄んだガラス越しの夜空」、1 が on「縁から広がる白い霜の結晶」。Three.js ShaderMaterial 用。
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
uniform float uAmount; // @default 0.62
varying vec2 vUv; varying vec3 vNormalW; varying vec3 vWorld; varying float vDepth;
void main(){
  vUv = uv;
  float phase = uTime / uLoop * TAU;
  float cyc = fract(uTime / uLoop);
  float onF = uOn; float amt = uAmount;
  vec3 pos = position;
  vec2 uvA = uv;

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
uniform float uAmount; // @default 0.62
uniform vec3 uColorA; // @default 0.039,0.086,0.149
uniform vec3 uColorB; // @default 0.875,0.933,0.961
uniform vec3 uColorC; // @default 1.0,0.69,0.337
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

  vec3 night = mix(colA, colA * 2.2 + vec3(0.02, 0.03, 0.05), uv.y);
  float star = step(0.985, hash21(floor(uv * vec2(160.0, 90.0))));
  night += vec3(0.8, 0.85, 0.9) * star * (0.6 + 0.4 * sin(phase * 3.0 + hash21(floor(uv * vec2(160.0, 90.0))) * TAU));
  vec2 md = (uv - vec2(0.72, 0.74)) * vec2(1.6, 1.0);
  float moon = 1.0 - smoothstep(0.055, 0.065, length(md));
  night += vec3(0.92, 0.94, 0.88) * moon + vec3(0.25, 0.28, 0.3) * exp(-dot(md, md) * 60.0);
  float edgeDist = min(min(uv.x, 1.0 - uv.x) * 1.6, min(uv.y, 1.0 - uv.y));
  float growth = amt * (0.78 + 0.22 * sin(phase));
  float front = edgeDist + (fbm2(uv * 6.0) - 0.5) * 0.34;
  float frost = smoothstep(growth, growth - 0.28, front) * onF;
  float branch = 1.0 - smoothstep(0.0, 0.09, voroEdge(uv * vec2(14.0, 9.0)));
  float branch2 = 1.0 - smoothstep(0.0, 0.06, voroEdge(uv * vec2(30.0, 19.0) + vec2(4.7, 2.3)));
  float sparkle = step(0.93, hash21(floor(uv * vec2(220.0, 124.0)))) * (0.5 + 0.5 * sin(phase * 5.0 + uv.x * 40.0));
  vec3 frostCol = colB * (0.62 + 0.38 * fbm2(uv * 9.0)) + vec3(0.35, 0.38, 0.4) * branch + vec3(0.2) * branch2 + vec3(0.5) * sparkle;
  frostCol += colC * 0.08 * (1.0 - uv.y);
  col = mix(night, frostCol, clamp(frost * (0.55 + 0.45 * branch + 0.3 * fbm2(uv * 12.0)), 0.0, 1.0));

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
