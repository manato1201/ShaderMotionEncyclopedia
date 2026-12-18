// 距離場モーフ(溶け合う形)(HLSL / Shader Model 6.0)
// 球・トーラス・立方体の符号付き距離場を補間しレイマーチングする。
// 中間で膨らみ・くびれが生まれる。off は補間せず主役を入れ替える。
// On = 1 が技法側、0 が比較側(形が重なって切り替わる)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Blend;  // モーフの進み具合の倍率 (既定 1)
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
  float3 ro = float3(sin(ph * TAU) * 0.7, 0.55, 3.4);
  float3 rd = normalize(float3((uv.x - 0.5) * 1.7, (uv.y - 0.5) * 1.05, -1.3));
  float seg = ph * 3.0;
  float kk = frac(seg);
  kk = kk * kk * (3.0 - 2.0 * kk) * Blend;
  float tHit = 0.0;
  float hit = 0.0;
  for (int k = 0; k < 80; k++) {
    float3 q = ro + rd * tHit;
    float dSphere = length(q) - 0.85;
    float2 tq = float2(length(float2(q.x, q.z)) - 0.72, q.y);
    float dTorus = length(tq) - 0.34;
    float3 bq = abs(q) - float3(0.68, 0.68, 0.68);
    float dBox = length(max(bq, float3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
    float dA = seg < 1.0 ? dSphere : (seg < 2.0 ? dTorus : dBox);
    float dB = seg < 1.0 ? dTorus : (seg < 2.0 ? dBox : dSphere);
    float d = On > 0.5 ? lerp(dA, dB, kk) : (kk < 0.5 ? dA : dB);
    if (d < 0.0015) { hit = 1.0; break; }
    tHit += max(d * 0.85, 0.004);
    if (tHit > 9.0) break;
  }
  float3 col = lerp(float3(0.10, 0.12, 0.20), float3(0.35, 0.45, 0.62), uv.y);
  float value = 0.0;
  if (hit > 0.5) {
    float3 q = ro + rd * tHit;
    float3 grad = float3(0.0, 0.0, 0.0);
    for (int a = 0; a < 3; a++) {
      float3 e = float3(a == 0 ? 0.002 : 0.0, a == 1 ? 0.002 : 0.0, a == 2 ? 0.002 : 0.0);
      float3 qp = q + e;
      float dSphere = length(qp) - 0.85;
      float2 tq = float2(length(float2(qp.x, qp.z)) - 0.72, qp.y);
      float dTorus = length(tq) - 0.34;
      float3 bq = abs(qp) - float3(0.68, 0.68, 0.68);
      float dBox = length(max(bq, float3(0.0, 0.0, 0.0))) + min(max(bq.x, max(bq.y, bq.z)), 0.0);
      float dA = seg < 1.0 ? dSphere : (seg < 2.0 ? dTorus : dBox);
      float dB = seg < 1.0 ? dTorus : (seg < 2.0 ? dBox : dSphere);
      float d = On > 0.5 ? lerp(dA, dB, kk) : (kk < 0.5 ? dA : dB);
      if (a == 0) grad.x = d;
      if (a == 1) grad.y = d;
      if (a == 2) grad.z = d;
    }
    float3 nrm = normalize(grad + float3(0.0001, 0.0001, 0.0001));
    float ndl = max(dot(nrm, normalize(float3(-0.45, 0.8, 0.55))), 0.0);
    col = float3(0.85, 0.50, 0.35) * (0.25 + 0.9 * ndl);
    value = clamp(1.0 - tHit / 7.0, 0.0, 1.0);
  }
    return float4(col, 1.0);
}
