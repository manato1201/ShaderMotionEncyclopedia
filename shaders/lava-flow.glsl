// 溶岩流(lava-flow)
// 岩の間を流れる溶岩の川。蛇行する水路のマスクの中を、周期ノイズで下流へ流れる熱の模様で満たし、冷えた地殻の板の割れ目から光が漏れるようにすると、熱くて重い流れになる。
// 時間は phase = uTime / uLoop * 2π と cyc = fract(uTime / uLoop) で使い、係数は整数周期なのでループの頭と尻が一致する。
// uOn = 0 が比較の off「冷えて固まった黒い岩」、1 が on「割れ目から光る溶岩の流れ」。Three.js ShaderMaterial 用。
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
uniform float uAmount; // @default 1.2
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
uniform float uAmount; // @default 1.2
uniform vec3 uColorA; // @default 0.102,0.051,0.031
uniform vec3 uColorB; // @default 1.0,0.267,0.0
uniform vec3 uColorC; // @default 1.0,0.824,0.247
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

  float cx = 0.5 + 0.17 * sin(uv.y * 8.0 + 1.3) + 0.05 * sin(uv.y * 17.0);
  float d = abs(uv.x - cx);
  float channel = smoothstep(0.3, 0.13, d);
  float flow = pnoise(vec2(uv.x * 6.0, uv.y * 10.0), vec2(0.0, -2.0), cyc);
  float flow2 = pnoise(vec2(uv.x * 12.0 + 3.0, uv.y * 20.0), vec2(0.0, -4.0), cyc);
  // ひびは流れの揺らぎで歪ませ、割れている所にだけ出す(2 回ぶんを重ねてつなぎ目を消す)
  vec2 q = vec2(uv.x * 7.0, uv.y * 11.0) + (vec2(flow, flow2) - 0.5) * 2.4;
  float crustEdge = mix(voroEdge(q - vec2(0.0, 2.0) * cyc), voroEdge(q - vec2(0.0, 2.0) * (cyc - 1.0)), cyc);
  float crack = (1.0 - smoothstep(0.0, 0.11, crustEdge)) * smoothstep(0.32, 0.68, flow);
  float crust = smoothstep(0.35, 0.75, flow) * channel;
  float heat = channel * (0.45 + 0.55 * flow2) * (1.0 - crust * 0.72) + crack * channel * 0.55;
  heat *= amt * onF;
  vec3 lava = mix(vec3(0.05, 0.01, 0.0), colB, clamp(heat * 1.6, 0.0, 1.0));
  lava = mix(lava, colC, clamp((heat - 0.55) * 1.8, 0.0, 1.0));
  lava = mix(lava, vec3(1.0, 0.98, 0.9), clamp((heat - 1.0) * 2.0, 0.0, 1.0));
  vec3 rock = colA * (0.7 + 0.6 * fbm2(uv * 14.0)) + vec3(0.05, 0.045, 0.04) * fbm2(uv * 40.0);
  rock += colB * 0.16 * channel * onF;
  vec3 cooled = rock * (0.8 + 0.4 * crack);
  col = mix(cooled, lava, clamp(channel * (0.35 + 0.65 * onF), 0.0, 1.0));
  col = mix(rock, col, clamp(channel + 0.25, 0.0, 1.0));

  float fog = clamp((vDepth - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
  col = mix(col, uFogColor, fog);
  gl_FragColor = vec4(col, alpha);
}
