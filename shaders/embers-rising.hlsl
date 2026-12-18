// 舞い上がる火の粉(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 夜空と木立の影の前に、格子ごとの点が上昇・横揺れ・明滅する火の粉を 3 層重ね、火元の明かりを下に置く。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「火の粉のない焚き火」、On = 1 が「舞い上がる火の粉」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 舞い上がる火の粉 / 0 = 火の粉のない焚き火(比較用)
    float    EmberAmt;  // 火の粉の量(0.8)
    float    RiseCycles;  // 上昇の速さ(周/loop)(2)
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


float3 shade(float2 uv, float ph, float on, float emberAmt, float riseCycles)
{
    float2 p = uv;
    float ang = ph * TAU;
    // 夜空と木立の影
    float3 col = lerp(float3(0.012, 0.016, 0.030), float3(0.030, 0.045, 0.075), p.y);
    float treeLine = 0.30 + 0.10 * vnoise(float2(p.x * 9.0, 2.0)) + 0.05 * vnoise(float2(p.x * 27.0, 5.0));
    float trees = 1.0 - smoothstep(treeLine - 0.01, treeLine + 0.01, p.y);
    col = lerp(col, float3(0.006, 0.010, 0.012), trees);
    // 星
    float2 sg = p * float2(90.0, 52.0);
    float2 scell = floor(sg);
    float srnd = hash21(scell);
    float sstar = exp(-length(frac(sg) - float2(0.5, 0.5)) * 10.0) * (srnd >= 0.94 ? 1.0 : 0.0);
    col += float3(0.7, 0.8, 0.95) * sstar * 0.5 * smoothstep(0.35, 0.7, p.y);
    // 火元の明かり(明滅する)
    float flicker = 0.82 + 0.18 * sin(ang * 7.0) * sin(ang * 3.0 + 1.3);
    float fireGlow = exp(-length((p - float2(0.5, 0.10)) * float2(1.5, 2.6)) * 3.4);
    col += float3(1.0, 0.42, 0.10) * fireGlow * (0.25 + 0.75 * on) * flicker * 0.85;
    float flame = exp(-length((p - float2(0.5, 0.16)) * float2(4.2, 2.0)) * 2.6)
      * (0.75 + 0.25 * vnoise(float2(p.x * 22.0, p.y * 9.0 - ph * 6.0)));
    col += float3(1.0, 0.55, 0.16) * flame * (0.3 + 0.7 * on) * 1.1;
    // 火の粉: 3 層の格子。点は上昇し、横に揺れ、明滅する
    float cycles = floor(riseCycles + 0.5);
    float fl = 0.0;
    for (int layer = 0; layer < 3; layer++) {
      fl += 1.0;
      float scale = 15.0 + fl * 6.0;
      float2 g = float2(p.x * scale * 1.5, p.y * scale);
      float2 cell = floor(g);
      float2 f = frac(g) - float2(0.5, 0.5);
      float rnd = hash21(cell + fl * 31.7);
      float life = frc(ph * cycles * (0.7 + 0.3 * fl) + rnd * 7.0);
      float sway = sin(ang * 2.0 + rnd * TAU + life * 5.0) * 0.30;
      float2 offs = float2((hash21(cell + float2(7.7, 7.7)) - 0.5) * 0.7 + sway, life * 1.6 - 0.8);
      float d = length(f - offs);
      float size = (0.16 - fl * 0.035) * (0.6 + 0.7 * frac(rnd * 3.3));
      float dotGlow = exp(-d / max(size, 0.02)) ;
      float alive = (rnd >= 1.0 - emberAmt * 0.8 ? 1.0 : 0.0) * smoothstep(0.06, 0.30, p.y);
      float fade = (1.0 - life) * smoothstep(0.0, 0.12, life);
      float twinkle = 0.55 + 0.45 * sin(ang * 9.0 + rnd * 40.0);
      float3 emberCol = lerp(float3(1.0, 0.30, 0.05), float3(1.0, 0.62, 0.18), 1.0 - life);
      float spread = exp(-abs(p.x - 0.5) * (2.2 - life * 1.1));
      col += emberCol * dotGlow * alive * fade * twinkle * spread * on * 1.6;
    }
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, EmberAmt, RiseCycles);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
