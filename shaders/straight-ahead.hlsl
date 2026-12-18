// ストレート・アヘッド(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 丘を跳ねて進む丸い生き物と、その残像、潰れと伸びを描く。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「決めたポーズの間を埋める」、On = 1 が「1コマずつ描き進める」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 1コマずつ描き進める / 0 = 決めたポーズの間を埋める(比較用)
    float    HopHeight;  // 跳ねの高さ(0.55)
    float    JitterAmt;  // 手描きの揺らぎ(1.0)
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


float3 shade(float2 uv, float ph, float on, float hopHeight, float jitterAmt)
{
    float2 p = uv;
    float3 col = lerp(float3(0.55, 0.72, 0.85), float3(0.85, 0.90, 0.92), p.y);
    col += float3(0.95, 0.85, 0.55) * exp(-length(p - float2(0.84, 0.84)) * 4.5) * 0.8;
    float hill = 0.24 + 0.05 * sin(p.x * 9.0);
    col = lerp(col, float3(0.35, 0.58, 0.30), 1.0 - smoothstep(hill - 0.01, hill + 0.01, p.y));
    col = lerp(col, float3(0.25, 0.46, 0.22), 1.0 - smoothstep(0.15, 0.17, p.y));
    // 生き物の位置: 行って戻る。跳ねは6回
    float travel = ph < 0.5 ? ph * 2.0 : 2.0 - ph * 2.0;
    float frame = floor(ph * 72.0);
    float jitter = (hash21(float2(frame, 3.0)) - 0.5) * 0.02 * jitterAmt * on;
    float cx = lerp(0.16, 0.84, travel) + jitter;
    float hopPh = frc(travel * 6.0);
    float hopY = sin(hopPh * 3.14159) * hopHeight * 0.42;
    float squash = 1.0 + (hopY < 0.02 ? -0.28 : hopY * 0.55) * (0.4 + 0.6 * on);
    float cy = 0.24 + hopY;
    // 残像(2コマ前と1コマ前)
    for (int i = 0; i < 2; i++) {
      float fi = 0.0;
      fi += 1.0;
      float back = fi * 0.035 * (ph < 0.5 ? 1.0 : -1.0);
      float ghost = circle(p, float2(cx - back, cy - fi * 0.012), 0.085);
      col = lerp(col, float3(0.95, 0.65, 0.35), (1.0 - smoothstep(0.0, 0.006, ghost)) * (0.30 - fi * 0.10) * on);
    }
    // 本体: 潰れと伸びのある丸い体、耳、目
    float2 q = (p - float2(cx, cy)) * float2(1.0 / max(2.0 - squash, 0.4), 1.0 / max(squash, 0.4));
    float bodyD = length(q) - 0.085;
    col = lerp(col, float3(0.96, 0.62, 0.30), 1.0 - smoothstep(0.0, 0.006, bodyD));
    float earLag = sin(ph * TAU * 6.0 - 1.2) * 0.03 * (0.4 + 0.6 * on);
    float ear = min(circle(p, float2(cx - 0.055 + earLag, cy + 0.10 * squash), 0.032),
      circle(p, float2(cx + 0.055 + earLag, cy + 0.10 * squash), 0.032));
    col = lerp(col, float3(0.90, 0.52, 0.24), 1.0 - smoothstep(0.0, 0.005, ear));
    float eye = min(circle(p, float2(cx - 0.032, cy + 0.02), 0.011),
      circle(p, float2(cx + 0.032, cy + 0.02), 0.011));
    col = lerp(col, float3(0.10, 0.08, 0.08), 1.0 - smoothstep(0.0, 0.004, eye));
    float cheek = min(circle(p, float2(cx - 0.055, cy - 0.025), 0.016),
      circle(p, float2(cx + 0.055, cy - 0.025), 0.016));
    col = lerp(col, float3(0.98, 0.55, 0.45), (1.0 - smoothstep(0.0, 0.008, cheek)) * 0.7);
    // 足元の影
    float shadow = exp(-length((p - float2(cx, 0.17)) * float2(2.6, 9.0)) * 2.2);
    col *= 1.0 - shadow * 0.28 * (1.0 - hopY * 1.2);
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, HopHeight, JitterAmt);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
