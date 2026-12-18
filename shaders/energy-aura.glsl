// エネルギーオーラ(energy-aura)
// キャラクターの周りに炎のように立ち上るエネルギーの膜。体の輪郭に沿った幅の包絡に、上昇するノイズで揺らした縁を掛け、内側ほど白く外側ほど色づくグラデーションにすると、力が噴き上がるオーラになる。
// 時間は phase = uTime / uLoop * 2π と cyc = fract(uTime / uLoop) で使い、係数は整数周期なのでループの頭と尻が一致する。
// uOn = 0 が比較の off「オーラなしの立ち姿」、1 が on「炎のように立ち上るオーラ」。Three.js ShaderMaterial 用。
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
uniform float uTime; // @default 1.5
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uAmount; // @default 1.4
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
uniform float uTime; // @default 1.5
uniform float uLoop; // @default 6
uniform float uOn; // @default 1
uniform float uAmount; // @default 1.4
uniform vec3 uColorA; // @default 0.49,0.976,1.0
uniform vec3 uColorB; // @default 0.231,0.424,1.0
uniform vec3 uColorC; // @default 0.706,0.361,1.0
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

  float rise = pnoise(vec2(uv.x * 7.0, uv.y * 4.0), vec2(0.0, 3.0), cyc);
  float rise2 = pnoise(vec2(uv.x * 13.0 + 5.0, uv.y * 7.0), vec2(0.0, 5.0), cyc);
  float width = (0.15 + 0.11 * sin(clamp(uv.y, 0.0, 1.0) * 3.14159)) * (1.0 - uv.y * 0.35);
  width += (rise - 0.5) * 0.16 + (rise2 - 0.5) * 0.06;
  float d = abs(uv.x - 0.5);
  float body = smoothstep(width, width - 0.1, d);
  float vert = smoothstep(0.02, 0.14, uv.y) * smoothstep(1.0, 0.72 + (rise - 0.5) * 0.2, uv.y);
  float mask = body * vert * onF;
  float core = smoothstep(width * 0.55, 0.0, d) * vert;
  vec3 auraCol = mix(colB, colC, clamp(uv.y * 1.2 + d * 1.5, 0.0, 1.0));
  auraCol = mix(auraCol, colA, clamp(core * 1.4, 0.0, 1.0));
  auraCol = mix(auraCol, vec3(1.0, 1.0, 1.0), clamp(core * core * 1.6, 0.0, 1.0));
  float flicker = 0.85 + 0.15 * sin(phase * 6.0) + 0.1 * sin(phase * 11.0 + uv.y * 9.0);
  col = auraCol * amt * flicker * (0.35 + 0.65 * mask);
  alpha = clamp(mask * 0.92, 0.0, 1.0);

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
