// 珊瑚・脳皺の成長模様(微分成長)(HLSL / Shader Model 6.0)
// 輪の長さが伸びるにつれて折れ畳みが深くなり、点は弧長で再配分されて
// 最小間隔を保つ。近傍反発の完全なシミュレーションではなく、その芯の近似。
// On = 1 が技法側、0 が比較側(単純な輪のまま)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Folds;  // 折れ畳みの山の数 (既定 7)
    float Count;  // 既定 72
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float g = On > 0.5 ? (1.0 - abs(1.0 - 2.0 * ph)) : 0.0;
  float total = 0.0;
  float3 prev = float3(1.15 * (1.0 + g * 0.38 * sin(1.3)), 0.95, 0.0);
  for (int k = 1; k <= 96; k++) {
    float ss = float(k) / 96.0;
    float ang = ss * TAU;
    float r = 1.15 * (1.0 + g * 0.38 * sin(ang * Folds + 1.3) + g * 0.18 * sin(ang * 13.0));
    float3 pp = float3(cos(ang) * r, 0.95 + sin(ang) * r * 0.72, sin(ang * 5.0) * 0.22 * g);
    total += distance(pp, prev);
    prev = pp;
  }
  float target = u * total;
  float cum = 0.0;
  float found = 0.0;
  float3 center = prev;
  prev = float3(1.15 * (1.0 + g * 0.38 * sin(1.3)), 0.95, 0.0);
  for (int kLp = 1; kLp <= 96; kLp++) {
    float ss = float(kLp) / 96.0;
    float ang = ss * TAU;
    float r = 1.15 * (1.0 + g * 0.38 * sin(ang * Folds + 1.3) + g * 0.18 * sin(ang * 13.0));
    float3 pp = float3(cos(ang) * r, 0.95 + sin(ang) * r * 0.72, sin(ang * 5.0) * 0.22 * g);
    float seg = distance(pp, prev);
    if (found < 0.5 && cum + seg >= target) {
      center = lerp(prev, pp, (target - cum) / max(seg, 0.00001));
      found = 1.0;
    }
    cum += seg;
    prev = pp;
  }
  float shade = 0.35 + 0.65 * g;
  float pscale = 1.15;
  float3 col = lerp(float3(0.85, 0.38, 0.30), float3(0.98, 0.72, 0.45), u);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
