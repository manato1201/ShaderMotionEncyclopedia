// 壊れる拘束の閾値(レンガ壁の崩壊)(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 衝撃点からの応力分布とレンガごとの閾値を比べ、超えた拘束だけを外して崩す。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「応力が閾値を超えた所だけ崩れ、遠いレンガは壁に残る」、On = 0 が「閾値なしで壁全体が一様に崩れる」。
// 近似の明記: 剛体シミュレーションではなく、応力場と閾値比較で拘束が外れる判定だけを取り出し、落下は変位で表す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(5)
    float    On;            // 1 = 応力が閾値を超えた所だけ崩れ、遠いレンガは壁に残る / 0 = 閾値なしで壁全体が一様に崩れる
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
float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - 0.5) * float2(1.78, 1.0);
  float tri = 1.0 - abs(1.0 - 2.0 * ph);
    float2 grid = float2(10.0, 6.0);
    float2 cell = floor(float2(uv.x, uv.y) * grid);
    float2 f = frac(float2(uv.x, uv.y) * grid);
    float2 center = (cell + 0.5) / grid;
    float2 impact = float2(0.38, 0.55);
    float stress = exp(-length((center - impact) * float2(1.78, 1.0)) * 3.4) * lerp(0.2, 1.25, tri);
    float threshold = 0.35 + 0.5 * hash21(cell);
    float broken = step(lerp(0.55, threshold, on), stress);
    float2 fall = float2((hash21(cell + 7.0) - 0.5) * 0.10, -0.16 - 0.12 * hash21(cell + 3.0)) * broken;
    float2 f2 = f - fall * grid;
    float brick = step(0.06, f2.x) * step(f2.x, 0.94) * step(0.10, f2.y) * step(f2.y, 0.90);
    float3 brickCol = lerp(float3(0.55, 0.26, 0.18), float3(0.68, 0.36, 0.24), hash21(cell + 11.0));
    brickCol *= 0.75 + 0.45 * clamp(stress, 0.0, 1.0);
    float3 col = lerp(float3(0.55, 0.62, 0.70), float3(0.78, 0.82, 0.86), uv.y);
    col = lerp(col, brickCol, brick);
    col += float3(1.0, 0.85, 0.5) * exp(-length((float2(uv.x, uv.y) - impact) * float2(1.78, 1.0)) * 14.0) * tri;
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
