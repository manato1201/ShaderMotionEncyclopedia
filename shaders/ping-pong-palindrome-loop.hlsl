// 折り返す往復ループ(ピンポン)(HLSL / Shader Model 6.0)
// 素材の時刻を三角波で折り返すピンポン再生。往路と復路で同じ並びを
// 辿る。off は鋸波で端から端へ跳ぶ。
// On = 1 が技法側、0 が比較側(頂上で麓へ跳ぶ)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Trips;  // 1ループの往復数 (既定 2)
    float Count;  // 既定 64
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float localPh = frac(u * 0.85 + ph);
  float tri = 1.0 - abs(1.0 - 2.0 * frac(localPh * Trips));
  float saw = frac(localPh * Trips);
  float s = On > 0.5 ? tri : saw;
  float x = lerp(-1.9, 1.9, s);
  float y = 0.45 + sin(s * 3.14159265) * 1.25;
  float3 center = float3(x, y, 0.0);
  float shade = u;
  float pulse = exp(-pow((frac(u * 0.85 + ph) - 0.5) * 5.0, 2.0));
  float pscale = (u > 0.97 ? 2.2 : 1.30) * (0.80 + pulse * 0.8);
  float3 col = u > 0.97 ? float3(0.92, 0.45, 0.25) : lerp(float3(0.30, 0.55, 0.90), float3(0.95, 0.75, 0.35), pulse);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
