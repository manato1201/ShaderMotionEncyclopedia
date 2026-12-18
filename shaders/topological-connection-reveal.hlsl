// つながる順に組み上がる橋(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 接続関係の順序(支える部品から)で部品を現し、組み立ての理屈を見せる。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「橋脚から主塔・ケーブル・橋桁・照明の順に組み上がる」、On = 0 が「全部が一斉にフェードインする」。
// 近似の明記: 接続グラフの走査そのものではなく、依存順序のレベル(0〜4)を部品に割り当てて順に現す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(5)
    float    On;            // 1 = 橋脚から主塔・ケーブル・橋桁・照明の順に組み上がる / 0 = 全部が一斉にフェードインする
    float    FogNear;
    float    FogFar;
    float    _pad0;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
    float3   FogColor;
    float    _pad5;
};

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos   : SV_Position;
    float2 uv    : TEXCOORD0;
    float  depth : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.depth = clip.w;
    return o;
}

static const float TAU = 6.28318530718;
float hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x),
             lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + float2(17.3, 9.1); a *= 0.5; }
  return v;
}
float segd(float2 p, float2 a, float2 b) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h);
}
float3 clamp3(float3 c) {
  return float3(clamp(c.x, 0.0, 1.0), clamp(c.y, 0.0, 1.0), clamp(c.z, 0.0, 1.0));
}
float revealAt(float progress, float level, float on) {
  return clamp(progress - level * on, 0.0, 1.0);
}
float partMask(float2 p, float level) {
  if (level < 0.5) {
    float m = smoothstep(0.01, -0.01, abs(p.x + 0.45) - 0.06) * step(p.y, -0.05);
    m = max(m, smoothstep(0.01, -0.01, abs(p.x - 0.45) - 0.06) * step(p.y, -0.05));
    return m;
  }
  if (level < 1.5) return smoothstep(0.01, -0.01, abs(p.x) - 0.045) * step(-0.05, p.y) * step(p.y, 0.42);
  if (level < 2.5) {
    float m = smoothstep(0.012, 0.006, segd(p, float2(0.0, 0.42), float2(-0.72, -0.02)));
    m = max(m, smoothstep(0.012, 0.006, segd(p, float2(0.0, 0.42), float2(0.72, -0.02))));
    m = max(m, smoothstep(0.010, 0.005, segd(p, float2(0.0, 0.30), float2(-0.45, -0.02))));
    m = max(m, smoothstep(0.010, 0.005, segd(p, float2(0.0, 0.30), float2(0.45, -0.02))));
    return m;
  }
  if (level < 3.5) return smoothstep(0.01, -0.01, abs(p.y + 0.04) - 0.035) * step(abs(p.x), 0.80);
  float m = exp(-length(p - float2(-0.60, 0.05)) * 22.0);
  m += exp(-length(p - float2(-0.30, 0.05)) * 22.0);
  m += exp(-length(p - float2(0.30, 0.05)) * 22.0);
  m += exp(-length(p - float2(0.60, 0.05)) * 22.0);
  return clamp(m, 0.0, 1.0);
}
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float progress = lerp(tri * 1.2, tri * 5.4, on);
    float3 col = lerp(float3(0.50, 0.66, 0.86), float3(0.82, 0.88, 0.94), uv.y);
    col = lerp(col, float3(0.22, 0.42, 0.60), step(uv.y, 0.20));
    float pier = partMask(p, 0.0);
    float tower = partMask(p, 1.0);
    float cable = partMask(p, 2.0);
    float deck = partMask(p, 3.0);
    float lamp = partMask(p, 4.0);
    col = lerp(col, float3(0.45, 0.44, 0.42), pier * revealAt(progress, 0.0, on));
    col = lerp(col, float3(0.72, 0.36, 0.28), tower * revealAt(progress, 1.0, on));
    col = lerp(col, float3(0.92, 0.90, 0.86), cable * revealAt(progress, 2.0, on));
    col = lerp(col, float3(0.30, 0.34, 0.40), deck * revealAt(progress, 3.0, on));
    col += float3(1.0, 0.85, 0.45) * lamp * revealAt(progress, 4.0, on);
    return col;
 
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frac(Time / Loop);
    float3 col = shade(i.uv, ph, On);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.18);
    return float4(col, 1.0);
}
