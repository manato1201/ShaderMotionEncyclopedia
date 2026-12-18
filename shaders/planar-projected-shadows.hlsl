// 平面投影の影（影地図なしの鋭い影）(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 平面への投影行列で影を直接描く: 光方向に沿って地面 y=0 まで伸ばした点が影になる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「影地図なしで輪郭の鋭い影が地面に落ちる」、On = 0 が「足元の丸いブロブ影だけになる」。
// 近似の明記: 3Dの投影行列ではなく、断面で影の投影点 = p - L×(p.y-地面)/L.y を計算する最小形。原理は平面投影と同じ。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(5)
    float    On;            // 1 = 影地図なしで輪郭の鋭い影が地面に落ちる / 0 = 足元の丸いブロブ影だけになる
    float    FogNear;
    float    FogFar;
    float    _pad0;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
    float3   FogColor;
    float    _pad5;
};

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos   : SV_Position;
    float2 uv    : TEXCOORD0;
    float  depth : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;
    return o;
}

static const float TAU = 6.28318530718;
float hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x),
             lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + float2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(float2 p, float2 a, float2 b) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
float3 clamp3(float3 c) {
  return float3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
float2 projectToGround(float2 q, float2 lightDir, float groundY) {
  float t = (groundY - q.y) / lightDir.y;
  return q + lightDir * t;
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float2 lightDir = normalize(float2(0.55, -1.0));
    float jump = tri;
    float2 hip = float2(-0.15, 0.02 + jump * 0.34);
    float2 head = hip + float2(0.03, 0.34);
    float2 footL = hip + float2(-0.16, -0.34 + jump * 0.10);
    float2 footR = hip + float2(0.18, -0.30 + jump * 0.16);
    float groundY = -0.36;
    float2 sHip = projectToGround(hip, lightDir, groundY);
    float2 sHead = projectToGround(head, lightDir, groundY);
    float2 sFootL = projectToGround(footL, lightDir, groundY);
    float2 sFootR = projectToGround(footR, lightDir, groundY);
    float shadowD = min(segd(p, sHip, sHead), min(segd(p, sHip, sFootL), segd(p, sHip, sFootR)));
    float planarShadow = smoothstep(0.075, 0.068, shadowD) * step(abs(p.y - groundY), 0.30);
    float blob = smoothstep(0.30, 0.10, length((p - float2(-0.12, groundY)) * float2(1.0, 3.2)));
    float3 col = lerp(float3(0.58, 0.72, 0.88), float3(0.86, 0.91, 0.96), uv.y);
    col = lerp(col, float3(0.62, 0.60, 0.54), step(p.y, groundY + 0.02));
    col *= 1.0 - lerp(blob, planarShadow, on) * 0.55;
    col = lerp(col, float3(0.24, 0.36, 0.62), smoothstep(0.075, 0.067, segd(p, hip, head)));
    col = lerp(col, float3(0.20, 0.22, 0.30), smoothstep(0.052, 0.045, segd(p, hip, footL)));
    col = lerp(col, float3(0.20, 0.22, 0.30), smoothstep(0.052, 0.045, segd(p, hip, footR)));
    col = lerp(col, float3(0.96, 0.80, 0.66), smoothstep(0.100, 0.092, length(p - (head + float2(0.01, 0.13)))));
    return col;
 
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frac(Time / Loop);
    float3 col = shade(i.uv, ph, On);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.18);
    return float4(col, 1.0);
}
