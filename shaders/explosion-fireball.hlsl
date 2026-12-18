// 爆発の火球(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 閃光、ノイズで崩れる輪郭の火球(白から赤へ冷める)、立ち上がる煙、地面の衝撃波を時間配分で重ねる。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「爆発前の静かな置き場」、On = 1 が「膨らむ火球と煙」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(6)
    float    On;            // 1 = 膨らむ火球と煙 / 0 = 爆発前の静かな置き場(比較用)
    float    BlastSize;  // 火球の大きさ(1.0)
    float    SmokeAmt;  // 煙の濃さ(0.8)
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


float3 shade(float2 uv, float ph, float on, float blastSize, float smokeAmt)
{
    float2 p = uv;
    float ang = ph * TAU;
    // 静かな置き場: 空、遠くの丘、地面
    float3 col = lerp(float3(0.16, 0.14, 0.12), float3(0.35, 0.42, 0.55), smoothstep(0.25, 0.95, p.y));
    float hill = 0.34 + 0.05 * vnoise(float2(p.x * 4.0, 1.0));
    col = lerp(col, float3(0.13, 0.16, 0.15), 1.0 - smoothstep(hill - 0.01, hill + 0.01, p.y));
    col = lerp(col, float3(0.20, 0.17, 0.14), 1.0 - smoothstep(0.24, 0.26, p.y));
    col += float3(0.9, 0.75, 0.5) * exp(-length(p - float2(0.82, 0.82)) * 5.0) * 0.5;
    // 爆発の時間配分: ph 0.08 で閃光、火球は膨らんで冷め、煙が残って消える
    float age = clamp((ph - 0.08) / 0.80, 0.0, 1.0);
    float alive = on * smoothstep(0.06, 0.09, ph) * (1.0 - smoothstep(0.90, 0.99, ph));
    float2 center = float2(0.5, 0.30 + age * 0.34);
    float grow = 1.0 - exp(-age * 5.0);
    float radius = blastSize * 0.34 * grow;
    float2 q = (p - center) * float2(1.55, 1.0);
    float d = length(q);
    float wobble = fbm(p * 7.0 + float2(0.0, -ph * 3.0)) - 0.5;
    float edge = radius * (1.0 + wobble * 0.55);
    // 火球: 中心ほど熱く、時間で冷める
    float heat = clamp(1.0 - d / max(edge, 0.001), 0.0, 1.0);
    float temp = heat * (1.0 - age * 0.75);
    float3 fireCol = lerp(float3(0.25, 0.05, 0.02), float3(0.95, 0.30, 0.05), smoothstep(0.05, 0.45, temp));
    fireCol = lerp(fireCol, float3(1.0, 0.72, 0.25), smoothstep(0.45, 0.75, temp));
    fireCol = lerp(fireCol, float3(1.0, 0.97, 0.90), smoothstep(0.75, 0.98, temp));
    float fireMask = (1.0 - smoothstep(edge * 0.92, edge * 1.05, d)) * alive;
    col = lerp(col, fireCol * 1.6, fireMask);
    // 煙: 火球の上に広がる灰色の雲
    float2 sq = (p - float2(0.5, 0.42 + age * 0.30)) * float2(1.35, 1.0);
    float smokeR = blastSize * (0.20 + age * 0.38);
    float smokeN = fbm(p * 6.0 + float2(ph * 1.0, -age * 2.0));
    float smokeMask = (1.0 - smoothstep(smokeR * 0.55, smokeR, length(sq) * (1.15 - smokeN * 0.5)))
      * smokeAmt * alive * smoothstep(0.10, 0.45, age);
    float3 smokeCol = lerp(float3(0.16, 0.15, 0.15), float3(0.42, 0.40, 0.39), smokeN);
    smokeCol += float3(0.55, 0.22, 0.05) * heat * (1.0 - age) * 0.6;
    col = lerp(col, smokeCol, clamp(smokeMask, 0.0, 0.92));
    // 閃光: 最初の一瞬だけ画面全体が白く飛ぶ
    float flash = exp(-abs(ph - 0.085) * 60.0) * on;
    col += float3(1.0, 0.95, 0.85) * flash * 1.4;
    // 衝撃波: 地面を走る楕円の輪
    float waveR = age * 0.85;
    float2 wq = (p - float2(0.5, 0.25)) * float2(1.0, 3.2);
    float wave = exp(-abs(length(wq) - waveR) * 34.0) * (1.0 - age) * alive;
    col += float3(0.85, 0.78, 0.66) * wave * 0.7;
    // 飛び散る破片の点
    float fi = 0.0;
    for (int i = 0; i < 14; i++) {
      fi += 1.0;
      float a = hash21(float2(fi * 3.1, 9.0)) * TAU;
      float speed = 0.25 + 0.45 * hash21(float2(fi * 5.7, 4.0));
      float2 pos = float2(0.5, 0.30) + float2(cos(a) * speed * age * 1.2,
        sin(a) * speed * age * 0.8 + age * 0.35 - age * age * 0.55);
      float shard = exp(-length((p - pos) * float2(1.5, 1.0)) * 90.0);
      col += float3(1.0, 0.55, 0.20) * shard * alive * (1.0 - age * 0.7) * 1.2;
    }
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, BlastSize, SmokeAmt);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
