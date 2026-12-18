// 境界のゴム抵抗(HLSL / Shader Model 6.0)
// 行き過ぎ量にゴム抵抗の関数 f(x)=(1-1/(cx/d+1))d を掛け、離すと
// 減衰振動で戻る。off は端で急停止する。
// On = 1 が技法側、0 が比較側(端で急に止まる)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Resistance;  // ゴム抵抗の係数 (既定 0.55)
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
  float drag = 0.0;
  float offset = 0.0;
  if (ph < 0.45) {
    drag = sin(ph / 0.45 * 1.5707963) * 0.85;
    float rb = (1.0 - 1.0 / (drag * Resistance / 1.6 + 1.0)) * 1.6;
    offset = On > 0.5 ? rb : 0.0;
  } else {
    float lt = (ph - 0.45) * 6.0;
    float start = (1.0 - 1.0 / (0.85 * Resistance / 1.6 + 1.0)) * 1.6;
    offset = On > 0.5 ? start * exp(-lt * 2.6) * cos(lt * 9.0) : 0.0;
  }
  float3 col = float3(0.10, 0.11, 0.15);
  float phone = (1.0 - smoothstep(-0.012, 0.012, max(abs(uv.x - 0.5) - 0.27, abs(uv.y - 0.5) - 0.44)));
  col = lerp(col, float3(0.16, 0.17, 0.22), phone);
  float value = offset;
  for (int k = 0; k < 7; k++) {
    float rowY = 0.88 - float(k) * 0.135 - offset * 0.28;
    float row = (1.0 - smoothstep(-0.008, 0.008, max(abs(uv.x - 0.5) - 0.23, abs(uv.y - rowY) - 0.052)));
    float3 rowCol = k - (k / 2) * 2 == 0 ? float3(0.91, 0.93, 0.95) : float3(0.79, 0.84, 0.91);
    col = lerp(col, rowCol, row * phone);
    float thumb = (1.0 - smoothstep(-0.006, 0.006, max(abs(uv.x - 0.36) - 0.055, abs(uv.y - rowY) - 0.036)));
    col = lerp(col, lerp(float3(0.30, 0.55, 0.85), float3(0.90, 0.60, 0.30), float(k) / 6.0), thumb * phone);
  }
  float edgeLine = (1.0 - smoothstep(0.002, 0.006, abs(uv.y - 0.945))) * phone;
  col = lerp(col, float3(0.95, 0.65, 0.30), edgeLine * 0.8);
    return float4(col, 1.0);
}
