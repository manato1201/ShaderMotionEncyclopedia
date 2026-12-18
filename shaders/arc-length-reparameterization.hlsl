// 曲線を等速で進む(弧長パラメータ化)(HLSL / Shader Model 6.0)
// 曲線を64分割して累積弧長表を作り、目標弧長から媒介変数を逆引きする。
// マーカーは等時間間隔の位置で、on では等間隔、off では詰まりと開きが出る。
// On = 1 が技法側、0 が比較側(媒介変数のまま進み速度が波打つ)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Segments;  // 弧長表の分割数 (既定 64)
    float Count;  // 既定 27
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float uu = frac(u + ph);
  float3 p0 = float3(-2.2, 0.95, 0.75);
  float total = 0.0;
  float3 prev = p0;
  for (int k = 1; k <= 64; k++) {
    float ss = float(k) / 64.0;
    float3 pp = float3((ss - 0.5) * 4.4, 0.95 + sin(ss * TAU * 2.0) * 0.42 * (0.35 + 0.65 * ss), cos(ss * TAU) * 0.75);
    total += distance(pp, prev);
    prev = pp;
  }
  float target = uu * total;
  float cum = 0.0;
  float found = 0.0;
  float3 centerArc = p0;
  prev = p0;
  for (int kLp = 1; kLp <= 64; kLp++) {
    float ss = float(kLp) / 64.0;
    float3 pp = float3((ss - 0.5) * 4.4, 0.95 + sin(ss * TAU * 2.0) * 0.42 * (0.35 + 0.65 * ss), cos(ss * TAU) * 0.75);
    float seg = distance(pp, prev);
    if (found < 0.5 && cum + seg >= target) {
      centerArc = lerp(prev, pp, (target - cum) / max(seg, 0.00001));
      found = 1.0;
    }
    cum += seg;
    prev = pp;
  }
  float3 centerRaw = float3((uu - 0.5) * 4.4, 0.95 + sin(uu * TAU * 2.0) * 0.42 * (0.35 + 0.65 * uu), cos(uu * TAU) * 0.75);
  float3 center = lerp(centerRaw, centerArc, On);
  float shade = u;
  float pscale = 1.0 + (u < 0.01 ? 1.3 : 0.0);
  float3 col = lerp(float3(0.16, 0.45, 0.85), float3(0.95, 0.55, 0.18), u);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
