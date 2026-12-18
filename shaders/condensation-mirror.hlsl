// 鏡の結露(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 映り込み(窓の明かりと人影)の上に、ノイズの濃淡を持つ曇りと格子状の水滴を重ね、動く拭き跡の帯で曇りを消す。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「拭きたての鏡」、On = 1 が「曇って水滴のついた鏡」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 曇って水滴のついた鏡 / 0 = 拭きたての鏡(比較用)
    float    FogAmt;  // 曇りの濃さ(0.85)
    float    DropAmt;  // 水滴の多さ(0.7)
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


float3 shade(float2 uv, float ph, float on, float fogAmt, float dropAmt)
{
    float2 p = uv;
    float ang = ph * TAU;
    // 映り込み: 部屋の壁、窓の明かり、人影
    float3 refl = lerp(float3(0.10, 0.13, 0.16), float3(0.22, 0.27, 0.31), p.y);
    float win = smoothstep(0.10, 0.16, p.x) * (1.0 - smoothstep(0.38, 0.44, p.x))
      * smoothstep(0.48, 0.54, p.y) * (1.0 - smoothstep(0.86, 0.92, p.y));
    refl += float3(0.55, 0.62, 0.66) * win;
    float winBar = (1.0 - smoothstep(0.004, 0.012, abs(p.x - 0.27)))
      + (1.0 - smoothstep(0.004, 0.012, abs(p.y - 0.70)));
    refl -= float3(0.18, 0.20, 0.22) * clamp(winBar, 0.0, 1.0) * win;
    float head = 1.0 - smoothstep(0.085, 0.105, length((p - float2(0.66, 0.66)) * float2(1.25, 1.0)));
    float body = 1.0 - smoothstep(0.16, 0.20, length((p - float2(0.66, 0.22)) * float2(1.15, 0.62)));
    refl = lerp(refl, float3(0.16, 0.15, 0.17), clamp(head + body, 0.0, 1.0) * 0.85);
    refl += float3(0.20, 0.16, 0.10) * exp(-length(p - float2(0.88, 0.82)) * 4.5);
    // 曇り: ノイズの濃淡と下側の溜まり
    float fogN = 0.55 + 0.45 * fbm(p * float2(5.0, 4.0) + float2(sin(ang) * 0.15, 0.0));
    float fog = fogAmt * on * fogN * (1.15 - 0.45 * p.y);
    // 拭き跡: 左右へ往復する帯で曇りを消す
    float wipeX = 0.5 + 0.34 * sin(ang);
    float wipeD = abs(p.x - wipeX + 0.03 * sin(p.y * 9.0 + ang));
    float clearBand = 1.0 - smoothstep(0.07, 0.16, wipeD);
    fog *= 1.0 - clearBand * 0.92;
    float3 col = lerp(refl, float3(0.72, 0.78, 0.82), clamp(fog, 0.0, 0.94));
    // 拭き跡の縁に寄った水の明るい線
    float rim = exp(-abs(wipeD - 0.13) * 55.0) * on;
    col += float3(0.10, 0.12, 0.13) * rim;
    // 水滴: 格子ごとに 1 つ、位置と大きさはハッシュ
    float2 g = p * float2(46.0, 34.0);
    float2 cell = floor(g);
    float2 f = frac(g) - float2(0.5, 0.5);
    float rnd = hash21(cell);
    float2 offs = float2(hash21(cell + float2(19.19, 19.19)), hash21(cell + float2(47.47, 47.47))) - float2(0.5, 0.5);
    float dd = length(f - offs * 0.55);
    float drop = (1.0 - smoothstep(0.05, 0.16, dd)) * (rnd >= 1.0 - dropAmt * 0.75 ? 1.0 : 0.0);
    float sparkle = exp(-dd * 14.0) * drop;
    col = lerp(col, refl * 1.25 + float3(0.08, 0.09, 0.10), drop * on * (1.0 - clearBand) * 0.8);
    col += float3(0.35, 0.40, 0.44) * sparkle * on * (1.0 - clearBand);
    // 垂れる水の筋を数本
    float streak = 0.0;
    float fi = 0.0;
    for (int i = 0; i < 5; i++) {
      fi += 1.0;
      float sx = 0.14 + 0.18 * fi + 0.05 * hash21(float2(fi * 7.0, 3.0));
      float headY = 0.92 - frc(ph * 1.0 + hash21(float2(fi * 3.0, 8.0))) * 0.75;
      float streakLine = exp(-abs(p.x - sx) * 160.0) * smoothstep(headY, headY + 0.03, p.y)
        * (1.0 - smoothstep(headY + 0.20, headY + 0.34, p.y));
      streak += streakLine;
    }
    col = lerp(col, refl * 1.2 + float3(0.06, 0.07, 0.08), clamp(streak, 0.0, 1.0) * on * 0.65);
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, FogAmt, DropAmt);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
