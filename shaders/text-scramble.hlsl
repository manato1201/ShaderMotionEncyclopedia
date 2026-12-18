// テキストスクランブル(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 看板の文字セルが記号の棒の組み合わせとして化け、左から順に確定していく様子を描く。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「ただ浮かび上がる文字」、On = 1 が「化けながら確定する文字」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 化けながら確定する文字 / 0 = ただ浮かび上がる文字(比較用)
    float    ScrambleRate;  // 入れ替えの速さ(回/秒)(18)
    float    ResolveAmt;  // 確定の速さ(1.0)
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


float3 shade(float2 uv, float ph, float on, float scrambleRate, float resolveAmt)
{
    float2 p = uv;
    float3 col = lerp(float3(0.05, 0.07, 0.10), float3(0.10, 0.14, 0.20), p.y);
    // 看板
    float board = smoothstep(0.06, 0.07, p.x) * (1.0 - smoothstep(0.93, 0.94, p.x))
      * smoothstep(0.30, 0.31, p.y) * (1.0 - smoothstep(0.70, 0.71, p.y));
    col = lerp(col, float3(0.07, 0.09, 0.12), board);
    float frameLine = board * (1.0 - smoothstep(0.085, 0.095, p.x) * (1.0 - smoothstep(0.905, 0.915, p.x))
      * smoothstep(0.325, 0.335, p.y) * (1.0 - smoothstep(0.665, 0.675, p.y)));
    col += float3(0.15, 0.55, 0.55) * frameLine * 0.8;
    // 文字セル 12 個: 確定前は記号の棒、確定後は整った棒の組み合わせ
    float progress = clamp((ph - 0.06) / (0.52 / resolveAmt), 0.0, 1.0);
    float frame = floor(ph * scrambleRate * 6.0);
    float fi = 0.0;
    for (int i = 0; i < 12; i++) {
      fi += 1.0;
      float cx = 0.115 + (fi - 1.0) * 0.066;
      float resolved = (progress * 12.0 >= fi) ? 1.0 : 0.0;
      resolved = lerp(1.0, resolved, on);
      float cellX = (p.x - cx) / 0.052;
      float cellY = (p.y - 0.40) / 0.20;
      float inCell = smoothstep(0.0, 0.06, cellX) * (1.0 - smoothstep(0.94, 1.0, cellX))
        * smoothstep(0.0, 0.04, cellY) * (1.0 - smoothstep(0.96, 1.0, cellY));
      float rnd = hash21(float2(fi * 13.0, frame));
      float bars = 0.0;
      float fj = 0.0;
      for (int j = 0; j < 4; j++) {
        fj += 1.0;
        float barOn = hash21(float2(fi * 7.0 + fj * 31.0, frame + fj)) > 0.45 ? 1.0 : 0.0;
        float settled = hash21(float2(fi * 7.0 + fj * 31.0, 5.0)) > 0.35 ? 1.0 : 0.0;
        float useBar = lerp(barOn, settled, resolved);
        float barY = 0.14 + fj * 0.20;
        bars += useBar * exp(-abs(cellY - barY) * 22.0)
          * smoothstep(0.08, 0.16, cellX) * (1.0 - smoothstep(0.84, 0.92, cellX));
      }
      float stem = exp(-abs(cellX - 0.5) * 18.0) * resolved;
      float glyph = clamp(bars + stem * 0.7, 0.0, 1.0) * inCell;
      float3 glyphCol = lerp(float3(0.35, 0.85, 0.85), float3(0.95, 0.98, 1.0), resolved);
      float fade = smoothstep(0.0, 0.06, ph) * (1.0 - smoothstep(0.90, 1.0, ph));
      col += glyphCol * glyph * fade * 1.25;
    }
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, ScrambleRate, ResolveAmt);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
