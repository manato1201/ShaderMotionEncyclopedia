// 流れる模様(フローノイズ)(HLSL / Shader Model 6.0)
// Perlin勾配ノイズの勾配ベクトルを時間で回転させるフローノイズ。
// 模様がスクロールせずその場で渦を巻く。4オクターブ合成。
// On = 1 が技法側、0 が比較側(静止した模様)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Scale;  // 基本周波数 (既定 3)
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
  float n = 0.0;
  float amp = 0.55;
  float freq = Scale;
  for (int oct = 0; oct < 4; oct++) {
    float2 gp = uv * float2(freq * 1.5, freq) + float(oct) * 17.31;
    float2 cell = floor(gp);
    float2 f = gp - cell;
    float2 sm = f * f * (float2(3.0, 3.0) - 2.0 * f);
    float cornerV[4];
    for (int c = 0; c < 4; c++) {
      float2 off = float2((c == 1 || c == 3) ? 1.0 : 0.0, c >= 2 ? 1.0 : 0.0);
      float2 cc = cell + off;
      float hash = frac(sin(dot(cc, float2(127.1, 311.7))) * 43758.5453);
      float ang = hash * TAU + (On > 0.5 ? ph * TAU : 0.0);
      float2 grad = float2(cos(ang), sin(ang));
      cornerV[c] = dot(grad, f - off);
    }
    float v = lerp(lerp(cornerV[0], cornerV[1], sm.x), lerp(cornerV[2], cornerV[3], sm.x), sm.y);
    n += v * amp;
    amp *= 0.55;
    freq *= 2.03;
  }
  float h = clamp(0.5 + n * 0.85, 0.0, 1.0);
  float3 col = lerp(float3(0.03, 0.16, 0.30), float3(0.10, 0.55, 0.68), smoothstep(0.15, 0.55, h));
  col = lerp(col, float3(0.85, 0.96, 0.98), smoothstep(0.68, 0.92, h));
  float value = h;
    return float4(col, 1.0);
}
