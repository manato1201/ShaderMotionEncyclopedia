// 石材の壁(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 段ごとにずらした石の並び、石ごとの色、目地、ノイズの凹凸陰影、ひび、下側の苔を重ね、光の帯を横切らせる。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「平らなコンクリート壁」、On = 1 が「石を積んだ壁」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 石を積んだ壁 / 0 = 平らなコンクリート壁(比較用)
    float    MossAmt;  // 苔の量(0.55)
    float    ReliefAmt;  // 凹凸の強さ(0.8)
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


float3 shade(float2 uv, float ph, float on, float mossAmt, float reliefAmt)
{
    float2 p = uv;
    float ang = ph * TAU;
    // 平らなコンクリート(off の姿)
    float3 flatCol = float3(0.42, 0.43, 0.44) * (0.92 + 0.08 * vnoise(p * 30.0));
    // 石の並び: 段ごとに半個ずらす
    float rows = 6.0;
    float row = floor(p.y * rows);
    float offset = frc(row * 0.5) * 0.5;
    float2 g = float2((p.x + offset / 4.0) * 4.0, p.y * rows);
    float2 cell = floor(g);
    float2 f = frac(g);
    float rnd = hash21(cell);
    float rnd2 = hash21(cell + float2(23.23, 23.23));
    // 目地: 石の縁からの距離
    float edgeD = min(min(f.x, 1.0 - f.x) * 0.25, min(f.y, 1.0 - f.y) / rows);
    float mortar = 1.0 - smoothstep(0.006, 0.016, edgeD + (vnoise(p * 40.0) - 0.5) * 0.008);
    // 石の色: 1つずつ違う灰色〜茶色
    float3 stone = lerp(float3(0.36, 0.34, 0.32), float3(0.55, 0.50, 0.44), rnd);
    stone = lerp(stone, float3(0.45, 0.42, 0.40), rnd2 * 0.6);
    // 凹凸: ノイズの高さと、その勾配による陰影
    float hgt = fbm(p * float2(18.0, 14.0) + rnd * 10.0);
    float hx = fbm((p + float2(0.006, 0.0)) * float2(18.0, 14.0) + rnd * 10.0);
    float hy = fbm((p + float2(0.0, 0.006)) * float2(18.0, 14.0) + rnd * 10.0);
    float shadeAmt = 0.75 + reliefAmt * ((hx - hgt) * 6.0 + (hy - hgt) * 4.0);
    stone *= clamp(shadeAmt, 0.45, 1.35);
    stone *= 0.85 + 0.30 * hgt;
    // ひび: ノイズの等高線近くを暗くする
    float crackN = abs(fbm(p * float2(6.0, 5.0) + float2(31.0, 31.0)) - 0.52);
    float crack = (1.0 - smoothstep(0.0, 0.012, crackN)) * (0.4 + 0.6 * rnd2);
    stone *= 1.0 - crack * 0.45;
    // 苔: 下側と目地から広がる
    float mossN = fbm(p * float2(11.0, 9.0) + 7.0);
    float moss = mossAmt * (1.0 - smoothstep(0.05, 0.55, p.y + (mossN - 0.5) * 0.35))
      * (0.35 + 0.65 * mortar + 0.4 * mossN);
    float3 mossCol = lerp(float3(0.10, 0.22, 0.07), float3(0.24, 0.42, 0.14), mossN);
    float3 col = lerp(stone, float3(0.30, 0.29, 0.27), mortar * 0.85);
    col = lerp(col, mossCol, clamp(moss, 0.0, 0.9));
    // 光の帯が横切る(凹凸の陰影を際立たせる)
    float sweepX = 0.5 + 0.55 * sin(ang);
    float sweep = exp(-abs(p.x - sweepX) * 3.2);
    col *= 0.82 + 0.38 * sweep;
    flatCol *= 0.88 + 0.20 * sweep;
    return lerp(flatCol, col, on);
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, MossAmt, ReliefAmt);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
