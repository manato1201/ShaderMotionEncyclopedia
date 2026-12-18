// 方解石の複屈折(二重に見える文字)(HLSL / Shader Model 6.0)
// 常光と異常光で屈折率が違うため像が二つに分かれる。異常光のずれは
// 結晶の回転で向きが変わる。文字模様を2回標本化して平均する。
// On = 1 が技法側、0 が比較側(ただの透明な板で像は一つ)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Split;  // 像のずれの最大量 (既定 0.34)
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
  float rot = sin(ph * TAU) * 0.49;
  float2 splitDir = float2(cos(rot), sin(rot));
  float2 offset = splitDir * Split * 0.16 * On;
  float3 accum = float3(0.0, 0.0, 0.0);
  for (int ray = 0; ray < 2; ray++) {
    float2 q = uv + (ray == 0 ? float2(0.0, 0.0) : offset);
    float2 cell = float2(frac(q.x * 7.0), frac(q.y * 5.0));
    float glyph = 0.0;
    float colBar = abs(cell.x - 0.30) < 0.07 && cell.y > 0.22 && cell.y < 0.78 ? 1.0 : 0.0;
    float rowBar = abs(cell.y - 0.72) < 0.06 && cell.x > 0.22 && cell.x < 0.72 ? 1.0 : 0.0;
    float midBar = abs(cell.y - 0.48) < 0.05 && cell.x > 0.30 && cell.x < 0.66 ? 1.0 : 0.0;
    float diag = abs((cell.x - 0.30) - (0.72 - cell.y) * 0.8) < 0.06 && cell.y > 0.22 && cell.y < 0.72 ? 1.0 : 0.0;
    glyph = max(max(colBar, rowBar), max(midBar, diag));
    float3 paper = float3(0.94, 0.92, 0.86);
    float3 ink = float3(0.10, 0.10, 0.14);
    accum += lerp(paper, ink, glyph);
  }
  float3 col = accum * 0.5;
  float2 cp = (uv - 0.5) * float2(1.5, 1.0);
  float crystal = (1.0 - smoothstep(-0.012, 0.012, max(abs(cp.x) - 0.52, abs(cp.y) - 0.34)));
  col = lerp(col, col * float3(0.92, 0.97, 1.05) + float3(0.04, 0.05, 0.06), crystal);
  float edge = (1.0 - smoothstep(0.003, 0.010, abs(max(abs(cp.x) - 0.52, abs(cp.y) - 0.34))));
  col = lerp(col, float3(0.55, 0.65, 0.75), edge * 0.8);
  float value = crystal;
    return float4(col, 1.0);
}
