// スクロール連動UI(送る量で場面が進む)(HLSL / Shader Model 6.0)
// 場面の進行がスクロール量の関数として決まるスクラブ。戻せば逆再生。
// off はスクロールと無関係に時間で進む。
// On = 1 が技法側、0 が比較側(時間で勝手に進む)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Cards;  // カードの枚数 (既定 5)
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
  float scroll = 1.0 - abs(1.0 - 2.0 * ph);
  float progress = On > 0.5 ? scroll : frac(ph * 1.7);
  float3 col = float3(0.10, 0.11, 0.15);
  float phone = (1.0 - smoothstep(-0.012, 0.012, max(abs(uv.x - 0.5) - 0.27, abs(uv.y - 0.5) - 0.44)));
  col = lerp(col, float3(0.94, 0.95, 0.97), phone);
  float value = progress;
  for (int k = 0; k < 5; k++) {
    float appear = clamp(progress * Cards - float(k), 0.0, 1.0);
    float cardY = 0.80 - float(k) * 0.155 - (1.0 - appear) * 0.10;
    float card = (1.0 - smoothstep(-0.008, 0.008, max(abs(uv.x - 0.48) - 0.20, abs(uv.y - cardY) - 0.062)));
    float3 cardCol = lerp(float3(0.25, 0.55, 0.85), float3(0.92, 0.58, 0.30), float(k) / 4.0);
    col = lerp(col, cardCol, card * phone * appear);
  }
  float barBg = (1.0 - smoothstep(-0.004, 0.004, max(abs(uv.x - 0.745) - 0.010, abs(uv.y - 0.5) - 0.40)));
  col = lerp(col, float3(0.82, 0.84, 0.88), barBg * phone);
  float thumbY = lerp(0.86, 0.14, scroll);
  float thumb = (1.0 - smoothstep(-0.005, 0.005, max(abs(uv.x - 0.745) - 0.014, abs(uv.y - thumbY) - 0.055)));
  col = lerp(col, float3(0.30, 0.32, 0.38), thumb * phone);
    return float4(col, 1.0);
}
