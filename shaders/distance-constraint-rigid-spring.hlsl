// 伸びない鎖・ロープ(距離拘束)(HLSL / Shader Model 6.0)
// 鎖の各節を距離拘束の反復緩和(Jakobsen法)で解き、節間距離を
// 静止長に保つ。off はたるみ量が変わるばね的な配置で間隔が伸縮する。
// On = 1 が技法側、0 が比較側(間隔が伸び縮みするばね)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float RestLength;  // 節間の静止長 (既定 0.23)
    float Count;  // 既定 21
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float2 anchorA = float2(-1.9, 1.95);
  float2 anchorB = float2(1.9, 1.95 + sin(ph * TAU) * 0.35);
  float2 pts[21];
  for (int k = 0; k < 21; k++) {
    float s = float(k) / 20.0;
    pts[k] = lerp(anchorA, anchorB, s) + float2(0.0, -sin(s * 3.14159265) * 0.85);
  }
  for (int it = 0; it < 28; it++) {
    pts[0] = anchorA;
    pts[20] = anchorB;
    for (int k = 0; k < 20; k++) {
      float2 delta = pts[k + 1] - pts[k];
      float dist = max(length(delta), 0.00001);
      float diff = (dist - RestLength) / dist;
      if (k == 0) {
        pts[k + 1] -= delta * diff;
      } else if (k == 19) {
        pts[k] += delta * diff;
      } else {
        pts[k] += delta * diff * 0.5;
        pts[k + 1] -= delta * diff * 0.5;
      }
    }
  }
  int idx = int(u * 20.999);
  float s = float(idx) / 20.0;
  float2 spring = lerp(anchorA, anchorB, s) + float2(0.0, -sin(s * 3.14159265) * (0.85 + 0.45 * sin(ph * TAU * 2.0)));
  float2 pos = lerp(spring, pts[idx], On);
  float3 center = float3(pos.x, pos.y, 0.0);
  float shade = s;
  float pscale = (idx == 0 || idx == 20) ? 1.5 : 1.05;
  float3 col = (idx == 0 || idx == 20) ? float3(0.95, 0.60, 0.18) : float3(0.55, 0.62, 0.72);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
