// デブリ飛散(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 壁の破片が放射状に飛んで落ち、粉塵が広がる様子を点の集まりで描く。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「その場で崩れ落ちる壁」、On = 1 が「吹き飛んで散らばる破片」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 吹き飛んで散らばる破片 / 0 = その場で崩れ落ちる壁(比較用)
    float    BlastPower;  // 爆発の勢い(1.0)
    float    GravityScale;  // 重力の強さ(1.0)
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


float3 shade(float2 uv, float ph, float on, float blastPower, float gravityScale)
{
    float2 p = uv;
    float3 col = lerp(float3(0.16, 0.15, 0.14), float3(0.38, 0.42, 0.50), smoothstep(0.2, 0.95, p.y));
    col = lerp(col, float3(0.24, 0.21, 0.18), 1.0 - smoothstep(0.17, 0.19, p.y));
    float age = clamp((ph - 0.10) / 0.62, 0.0, 1.0);
    float rewind = smoothstep(0.88, 1.0, ph);
    age = lerp(age, 0.0, rewind);
    // 粉塵
    float2 dustC = float2(0.5, 0.34 + age * 0.10);
    float dust = exp(-length((p - dustC) * float2(1.5, 1.0)) * (3.2 - age * 1.6))
      * age * (1.0 - age * 0.55) * on;
    col = lerp(col, float3(0.55, 0.50, 0.44), clamp(dust * (0.5 + 0.5 * fbm(p * 8.0)), 0.0, 0.75));
    // 破片 26 個
    float fi = 0.0;
    for (int i = 0; i < 26; i++) {
      fi += 1.0;
      float h1 = hash21(float2(fi * 3.7, 11.0));
      float h2 = hash21(float2(fi * 5.3, 23.0));
      float h3 = hash21(float2(fi * 7.9, 37.0));
      float2 start = float2(0.36 + frc(fi * 0.37) * 0.28, 0.24 + frc(fi * 0.61) * 0.34);
      float2 dir = normalize(start - float2(0.5, 0.38) + float2(0.001, 0.02));
      float speed = (0.25 + h1 * 0.75) * blastPower;
      float2 vel = dir * speed * on + float2(0.0, 0.35 * h2 * on);
      float2 pos = start + vel * age * 0.85;
      pos.y -= gravityScale * age * age * 0.55;
      pos.y = max(pos.y, 0.19 + h3 * 0.02);
      float size = 0.012 + h3 * 0.026;
      float shard = circle(p, pos, size);
      float3 shardCol = lerp(float3(0.45, 0.38, 0.32), float3(0.68, 0.60, 0.50), h2);
      col = lerp(col, shardCol, 1.0 - smoothstep(0.0, 0.005, shard));
    }
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, BlastPower, GravityScale);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
