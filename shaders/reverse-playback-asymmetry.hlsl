// 逆再生で滝が逆流する(HLSL / Shader Model 6.0)
// GLSL 版と同じ芯の計算: 落下と拡散の時間の向きを反転し、上昇と収束に変える逆再生。
// 板の uv だけを使う最小再現で、デモの実景そのものではない。On = 1 が「滝が逆流し水しぶきが収束する」、On = 0 が「通常再生で落下と拡散になる」。
// 近似の明記: 流体シミュレーションではなく、粒子の落下位相の符号反転で逆再生の非対称性を示す最小形。
// ph はループ内の位置(0..1)で、時間の係数は整数周期か往復(tri)。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 滝が逆流し水しぶきが収束する / 0 = 通常再生で落下と拡散になる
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
    float dirSign = lerp(1.0, -1.0, on);
    float3 col = lerp(float3(0.10, 0.14, 0.18), float3(0.20, 0.28, 0.34), uv.y);
    col = lerp(col, float3(0.16, 0.20, 0.16), smoothstep(0.02, -0.02, abs(p.x) - 0.62));
    float fall = 0.0;
    for (int i = 0; i < 28; i++) {
      float fi = float(i);
      float x0 = -0.30 + 0.60 * hash21(float2(fi, 1.0));
      float speed = 0.55 + 0.5 * hash21(float2(fi, 2.0));
      float y = frac(hash21(float2(fi, 3.0)) + dirSign * ph * speed * 2.0);
      float2 pos = float2(x0 + 0.03 * sin(fi * 7.0 + ph * TAU * 2.0), lerp(0.42, -0.36, y));
      fall += exp(-length((p - pos) * float2(2.6, 1.0)) * 26.0);
    }
    col += float3(0.65, 0.82, 0.95) * clamp(fall, 0.0, 1.2) * 0.8;
    float splashY = lerp(-0.38, 0.44, on);
    float splash = exp(-abs(p.y - splashY) * 18.0) * exp(-abs(p.x) * 2.4)
      * (0.6 + 0.4 * sin(p.x * 46.0 - dirSign * ph * TAU * 3.0));
    col += float3(0.85, 0.92, 1.0) * splash * 0.7;
    col = lerp(col, float3(0.20, 0.34, 0.44), step(uv.y, 0.10));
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
