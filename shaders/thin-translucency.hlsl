// 薄い葉の透過光(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 葉の地色に葉脈の暗い線を引き、太陽の位置に近い薄い部分ほど黄緑に透かす。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「表から見た暗い葉」、On = 1 が「透けて光る葉」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 透けて光る葉 / 0 = 表から見た暗い葉(比較用)
    float    TransAmt;  // 透過の強さ(0.9)
    float    VeinAmt;  // 葉脈の濃さ(0.7)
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
    o.depth = clip.w;                               // 透視投影では w が視点からの奥行き
    return o;
}

static const float TAU = 6.28318530718;
float frc(float x) { return x - floor(x); }
float hash21(float2 p) {
  float2 q = frac(p * float2(123.34, 345.45));
  float d = dot(q, q + float2(34.345, 34.345));
  q += float2(d, d);
  return frac(q.x * q.y);
}
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (float2(3.0, 3.0) - f * 2.0);
  float a = hash21(i);
  float b = hash21(i + float2(1.0, 0.0));
  float c = hash21(i + float2(0.0, 1.0));
  float d = hash21(i + float2(1.0, 1.0));
  return lerp(lerp(a, b, u.x), lerp(c, d, u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + float2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}
float capsule(float2 p, float2 a, float2 b, float r) {
  float2 pa = p - a;
  float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
  return length(pa - ba * h) - r;
}
float circle(float2 p, float2 c, float r) { return length(p - c) - r; }


float3 shade(float2 uv, float ph, float on, float transAmt, float veinAmt)
{
    float2 p = uv;
    float ang = ph * TAU;
    // 葉の地色: 深緑の濃淡
    float mottling = fbm(p * 9.0);
    float3 leaf = lerp(float3(0.045, 0.16, 0.05), float3(0.10, 0.30, 0.09), mottling);
    // 葉脈: 中央の主脈と斜めの側脈
    float mainVein = exp(-abs(p.x - 0.5) * 42.0);
    float sidePhase = abs(frc((p.y * 7.0 - abs(p.x - 0.5) * 2.6)) - 0.5);
    float sideVein = exp(-sidePhase * 26.0) * smoothstep(0.02, 0.12, abs(p.x - 0.5));
    float vein = clamp(mainVein + sideVein * 0.8, 0.0, 1.0);
    leaf *= 1.0 - vein * veinAmt * 0.45;
    // 太陽の位置(左右に揺れる)と、葉の薄さ
    float2 sunPos = float2(0.5 + 0.22 * sin(ang), 0.72 + 0.08 * sin(ang * 2.0));
    float sunDist = length((p - sunPos) * float2(1.3, 1.0));
    float backlight = exp(-sunDist * 2.1);
    float thin = 1.0 - vein * 0.75;
    thin *= 0.55 + 0.45 * mottling;
    float edgeDark = smoothstep(0.0, 0.10, min(min(p.x, 1.0 - p.x), min(p.y, 1.0 - p.y)));
    thin *= 0.35 + 0.65 * edgeDark;
    // 透過光: 薄い所が黄緑に透ける
    float3 glowCol = lerp(float3(0.35, 0.62, 0.12), float3(0.78, 0.92, 0.35), backlight);
    float3 col = leaf + glowCol * backlight * thin * transAmt * on * 1.15;
    // 表の光(off でも残る弱い陰影)
    col += float3(0.05, 0.08, 0.04) * (0.5 + 0.5 * sin(ang * 2.0 + p.y * 3.0));
    // 葉脈は透けても暗く残る
    col *= 1.0 - vein * veinAmt * 0.30 * on;
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, TransAmt, VeinAmt);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
