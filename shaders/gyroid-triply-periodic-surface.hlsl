// ジャイロイド格子(周期構造のブロック)(HLSL / Shader Model 6.0)
// ジャイロイド場 sinx·cosy+siny·cosz+sinz·cosx の等値面を箱の中で
// レイマーチングする。off は場を無視した中実の箱。
// On = 1 が技法側、0 が比較側(中身の詰まった塊)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Threshold;  // 等値面のしきい値 (既定 0.25)
    float Scale;  // 周期の細かさ (既定 3.4)
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };
VSOut VSMain(VSIn In)
{
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(In.pos, 1.0)));
    Out.uv = In.uv;
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    float2 uv = In.uv;
    float ph = frac(Time / Loop);
  float rot = ph * TAU;
  float3 ro = float3(sin(rot) * 3.6, 1.15, cos(rot) * 3.6);
  float3 fwd = normalize(float3(0.0, 0.15, 0.0) - ro);
  float3 right = normalize(cross(fwd, float3(0.0, 1.0, 0.0)));
  float3 upv = cross(right, fwd);
  float3 rd = normalize(fwd * 1.35 + right * (uv.x - 0.5) * 1.7 + upv * (uv.y - 0.5) * 1.05);
  float tHit = 0.0;
  float hit = 0.0;
  for (int k = 0; k < 110; k++) {
    float3 q = ro + rd * tHit;
    float3 bq = abs(q) - float3(1.08, 1.08, 1.08);
    float dBox = length(max(bq, float3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
    float3 sp = q * Scale;
    float field = sin(sp.x) * cos(sp.y) + sin(sp.y) * cos(sp.z) + sin(sp.z) * cos(sp.x);
    float d = dBox;
    if (On > 0.5) d = max(dBox, (Threshold - field) * 0.30);
    if (d < 0.002) { hit = 1.0; break; }
    tHit += max(d * 0.75, 0.006);
    if (tHit > 10.0) break;
  }
  float3 col = lerp(float3(0.09, 0.11, 0.17), float3(0.38, 0.48, 0.62), uv.y);
  float value = 0.0;
  if (hit > 0.5) {
    float3 q = ro + rd * tHit;
    float3 grad = float3(0.0, 0.0, 0.0);
    for (int a = 0; a < 3; a++) {
      float3 e = float3(a == 0 ? 0.003 : 0.0, a == 1 ? 0.003 : 0.0, a == 2 ? 0.003 : 0.0);
      float3 qp = q + e;
      float3 bq = abs(qp) - float3(1.08, 1.08, 1.08);
      float dBox = length(max(bq, float3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
      float3 sp = qp * Scale;
      float field = sin(sp.x) * cos(sp.y) + sin(sp.y) * cos(sp.z) + sin(sp.z) * cos(sp.x);
      float d = dBox;
      if (On > 0.5) d = max(dBox, (Threshold - field) * 0.30);
      if (a == 0) grad.x = d;
      if (a == 1) grad.y = d;
      if (a == 2) grad.z = d;
    }
    float3 nrm = normalize(grad + float3(0.0001, 0.0001, 0.0001));
    float ndl = max(dot(nrm, normalize(float3(-0.45, 0.8, 0.55))), 0.0);
    float rim = pow(1.0 - abs(dot(nrm, rd)), 3.0);
    col = float3(0.72, 0.76, 0.80) * (0.25 + 0.85 * ndl) + float3(0.25, 0.55, 0.75) * rim * 0.6;
    value = clamp(1.0 - tHit / 8.0, 0.0, 1.0);
  }
    return float4(col, 1.0);
}
