// VHSエフェクト(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 夕景の映像を色ごとに横へずらして引き、走査線・ノイズ・流れるトラッキング帯・下端の折れを重ねる。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「きれいな元の映像」、On = 1 が「VHSの再生画面」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = VHSの再生画面 / 0 = きれいな元の映像(比較用)
    float    NoiseAmt;  // ノイズの量(0.7)
    float    TrackingAmt;  // トラッキングの乱れ(0.8)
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


float3 scene(float2 p) {
  float3 col = lerp(float3(0.98, 0.55, 0.30), float3(0.25, 0.35, 0.65), smoothstep(0.35, 0.95, p.y));
  float sun = 1.0 - smoothstep(0.13, 0.145, length((p - float2(0.68, 0.58)) * float2(1.5, 1.0)));
  col = lerp(col, float3(1.0, 0.85, 0.55), sun);
  float mt1 = 0.52 - abs(p.x - 0.30) * 0.55;
  col = lerp(col, float3(0.16, 0.20, 0.34), 1.0 - smoothstep(mt1 - 0.01, mt1 + 0.01, p.y));
  float mt2 = 0.44 - abs(p.x - 0.78) * 0.45;
  col = lerp(col, float3(0.10, 0.14, 0.26), 1.0 - smoothstep(mt2 - 0.01, mt2 + 0.01, p.y));
  col = lerp(col, float3(0.08, 0.16, 0.12), 1.0 - smoothstep(0.20, 0.22, p.y));
  float house = smoothstep(0.16, 0.17, p.x) * (1.0 - smoothstep(0.30, 0.31, p.x))
    * smoothstep(0.20, 0.21, p.y) * (1.0 - smoothstep(0.33, 0.34, p.y));
  float roof = (1.0 - smoothstep(0.0, 0.012, abs(p.y - (0.40 - abs(p.x - 0.235) * 0.9))))
    * smoothstep(0.13, 0.15, p.x) * (1.0 - smoothstep(0.32, 0.34, p.x));
  col = lerp(col, float3(0.92, 0.88, 0.80), house);
  col = lerp(col, float3(0.55, 0.25, 0.18), clamp(roof, 0.0, 1.0));
  float win = smoothstep(0.205, 0.21, p.x) * (1.0 - smoothstep(0.26, 0.265, p.x))
    * smoothstep(0.24, 0.245, p.y) * (1.0 - smoothstep(0.29, 0.295, p.y));
  col = lerp(col, float3(1.0, 0.80, 0.40), win);
  return col;
}

float3 shade(float2 uv, float ph, float on, float noiseAmt, float trackingAmt)
{
    float2 p = uv;
    float frame = floor(ph * 30.0);
    // 行ごとの横揺れ(フレーム単位で切り替わる)
    float rowJitter = (hash21(float2(floor(p.y * 90.0), frame)) - 0.5) * 0.006 * on;
    // トラッキング帯: 上へ流れる帯の中は大きく乱れる
    float bandY = frc(ph * 1.0 + 0.15);
    float band = exp(-abs(p.y - bandY) * 14.0) * trackingAmt * on;
    float bandShift = band * (hash21(float2(floor(p.y * 160.0), frame + 7.0)) - 0.5) * 0.09;
    // 下端の折れ
    float fold = (1.0 - smoothstep(0.0, 0.045, p.y)) * on;
    float2 q = p + float2(rowJitter + bandShift + fold * 0.03, 0.0);
    // 色ずれ: 赤・緑・青を横にずらして引く
    float ca = 0.006 * on;
    float3 col = float3(scene(q + float2(ca, 0.0)).x, scene(q).y, scene(q - float2(ca, 0.0)).z);
    // 色の滲みと彩度の落ち
    float lum = dot(col, float3(0.333, 0.334, 0.333));
    col = lerp(col, float3(lum, lum, lum), 0.18 * on);
    col = lerp(col, col * float3(1.04, 0.98, 0.94), on);
    // 走査線
    float scan = 0.88 + 0.12 * sin(p.y * 220.0 * 3.14159);
    col *= lerp(1.0, scan, on);
    // ノイズ(砂嵐)
    float grain = hash21(float2(p.x * 320.0 + frame * 17.0, p.y * 240.0 - frame * 29.0));
    col += (grain - 0.5) * 0.16 * noiseAmt * on;
    col = lerp(col, float3(grain, grain, grain), band * 0.75);
    // 下端の明るい線
    col += float3(0.7, 0.72, 0.75) * exp(-abs(p.y - 0.012) * 160.0) * on * 0.8;
    // 再生マーク: 左上の三角と棒(色ずれの外で描く)
    float tri = smoothstep(0.055, 0.06, p.x) * (1.0 - smoothstep(0.085, 0.09, p.x))
      * (1.0 - smoothstep(0.0, 0.008, abs(p.y - 0.90) - (0.09 - p.x) * 0.9));
    float bar1 = smoothstep(0.11, 0.115, p.x) * (1.0 - smoothstep(0.125, 0.13, p.x))
      * smoothstep(0.865, 0.87, p.y) * (1.0 - smoothstep(0.93, 0.935, p.y));
    col = lerp(col, float3(0.95, 0.96, 0.97), clamp(tri + bar1, 0.0, 1.0) * on * 0.9);
    // 四隅の暗さ
    float vig = 1.0 - 0.35 * on * pow(length((p - 0.5) * float2(1.3, 1.0)), 2.4);
    col *= vig;
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, NoiseAmt, TrackingAmt);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
