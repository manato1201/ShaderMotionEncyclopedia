// スケッチ風(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。On = 0 が比較の off「滑らかな色の静物」、1 が on「ハッチングで描く鉛筆スケッチ」。
// 時間の係数は整数周期なので Loop 秒で頭と尻が一致する。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain
cbuffer PerObject : register(b0)
{
    float4x4 World; float4x4 ViewProj;
    float Time; float Loop; float On; float Amount;
    float FogNear; float FogFar; float _padA; float _padB;
    float3 ColorA; float _pad0; float3 ColorB; float _pad1; float3 ColorC; float _pad2;
    float3 LightDir; float _pad3; float3 LightColor; float _pad4;
    float3 SkyColor; float _pad5; float3 GroundColor; float _pad6;
    float3 FogColor; float _pad7; float3 CameraPos; float _pad8;
};

static const float TAU = 6.28318530718;
float hash21(float2 p){ p=frac(p*float2(123.34,345.45)); p+=dot(p,p+34.345); return frac(p.x*p.y); }
float noise2(float2 p){ float2 i=floor(p); float2 f=frac(p); float2 u=f*f*(3.0-2.0*f);
  return lerp(lerp(hash21(i),hash21(i+float2(1.0,0.0)),u.x),lerp(hash21(i+float2(0.0,1.0)),hash21(i+float2(1.0,1.0)),u.x),u.y); }
float fbm2(float2 p){ float v=0.0; float a=0.5; for(int i=0;i<4;i++){ v+=a*noise2(p); p=p*2.03+float2(17.3,9.1); a*=0.5; } return v; }
float pnoise(float2 p, float2 shift, float cyc){ return lerp(fbm2(p-shift*cyc), fbm2(p-shift*(cyc-1.0)), cyc); }
float voroEdge(float2 p){ float2 ip=floor(p); float2 fp=frac(p); float f1=8.0; float f2=8.0;
  for(int j=-1;j<=1;j++){ for(int i=-1;i<=1;i++){ float2 g=float2(float(i),float(j));
    float2 o=float2(hash21(ip+g),hash21(ip+g+float2(19.19,7.7))); float2 r=g+o-fp; float d=dot(r,r);
    if(d<f1){ f2=f1; f1=d; } else if(d<f2){ f2=d; } } }
  return sqrt(f2)-sqrt(f1); }

struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float3 normalW : TEXCOORD1; float3 world : TEXCOORD2; float depth : TEXCOORD3; };
VSOut VSMain(VSIn v)
{
    VSOut o; o.uv = v.uv;
    float phase = Time / Loop * TAU;
    float cyc = frac(Time / Loop);
    float onF = On; float amt = Amount;
    float3 pos = v.pos;
    float2 uvA = v.uv;

    float4 world = mul(World, float4(pos, 1.0));
    o.world = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    float4 clip = mul(ViewProj, world);
    o.pos = clip; o.depth = clip.w;
    return o;
}
float4 PSMain(VSOut i) : SV_Target
{
    float2 uv = i.uv;
    float phase = Time / Loop * TAU;
    float cyc = frac(Time / Loop);
    float onF = On; float amt = Amount;
    float3 colA = ColorA; float3 colB = ColorB; float3 colC = ColorC;
    float3 nrm = normalize(i.normalW);
    float3 viewDir = normalize(CameraPos - i.world);
    float3 lightDir = normalize(LightDir);
    float3 col = colA; float alpha = 1.0;

  float ndl = max(dot(nrm, lightDir), 0.0);
  float shade = 1.0 - ndl;
  float freq = 36.0 * amt;
  float line1 = smoothstep(0.25, 0.45, 0.5 + 0.5 * sin((uv.x + uv.y) * freq * 6.28318 + fbm2(uv * 8.0) * 2.0 + phase));
  float line2 = smoothstep(0.25, 0.45, 0.5 + 0.5 * sin((uv.x - uv.y) * freq * 6.28318 + fbm2(uv * 8.0 + float2(3.0, 1.0)) * 2.0 + phase));
  float hatch = 0.0;
  hatch = max(hatch, step(0.38, shade) * line1 * 0.75);
  hatch = max(hatch, step(0.66, shade) * max(line1, line2));
  float outline = smoothstep(0.55, 0.92, 1.0 - max(dot(nrm, viewDir), 0.0));
  float3 paper = colB * (0.92 + 0.08 * fbm2(uv * 24.0));
  float3 tint = lerp(paper, colA, 0.38 * (0.4 + 0.6 * ndl));
  float3 sketch = lerp(tint, colC, clamp(hatch * 0.85 + outline * 0.8, 0.0, 1.0));
  float3 smoothCol = colA * (0.35 + 0.75 * ndl);
  col = lerp(smoothCol, sketch, onF);

    float fog = saturate((i.depth - FogNear) / (FogFar - FogNear));
    col = lerp(col, FogColor, fog);
    return float4(col, alpha);
}
