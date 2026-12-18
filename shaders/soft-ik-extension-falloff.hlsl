// ソフトIK(伸び切りの緩和)(HLSL / Shader Model 6.0)
// 2ボーンIKの到達距離を、伸び切り付近で滑らかに圧縮するソフトIK。
// 肘の曲がりが残ったまま届く。off はそのまま解いて伸び切る。
// On = 1 が技法側、0 が比較側(伸び切る瞬間にカクつく)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Softness;  // 圧縮が始まる余裕 (既定 0.18)
    float Count;  // 既定 36
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float2 shoulder = float2(-0.95, 1.45);
  float reach = 0.55 + (1.0 - abs(1.0 - 2.0 * ph)) * 1.25;
  float2 target = float2(-0.95 + reach, 1.45 + sin(ph * TAU) * 0.18);
  float l1 = 0.78;
  float l2 = 0.74;
  float2 toT = target - shoulder;
  float dRaw = length(toT);
  float2 dir = toT / max(dRaw, 0.00001);
  float maxD = l1 + l2;
  float d = min(dRaw, maxD);
  if (On > 0.5) {
    float start = maxD - Softness;
    if (dRaw > start) {
      float x = (dRaw - start) / Softness;
      d = start + Softness * (1.0 - exp(-x)) / (1.0 - exp(-1.0)) * 0.92;
    }
  }
  float2 hand = shoulder + dir * d;
  float cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * max(d, 0.00001)), -1.0, 1.0);
  float angA = acos(cosA);
  float baseAng = atan2(dir.y, dir.x);
  float2 elbow = shoulder + float2(cos(baseAng - angA), sin(baseAng - angA)) * l1;
  float2 pos = float2(0.0, 0.0);
  float isTarget = 0.0;
  if (u > 0.94) { pos = target; isTarget = 1.0; }
  else if (u < 0.47) pos = lerp(shoulder, elbow, u / 0.47);
  else pos = lerp(elbow, hand, (u - 0.47) / 0.47);
  float3 center = float3(pos.x, pos.y, 0.0);
  float shade = u;
  float pscale = isTarget > 0.5 ? 1.7 : 1.0;
  float3 col = isTarget > 0.5 ? float3(0.80, 0.20, 0.16) : lerp(float3(0.22, 0.42, 0.65), float3(0.88, 0.66, 0.50), u);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
