// パリィとガード(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 剣を振る敵と盾を構える守り手の影絵に、接触の瞬間の火花とのけぞりを重ねる。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「受け止めてよろけるガード」、On = 1 が「弾いて火花が散るパリィ」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(4)
    float    On;            // 1 = 弾いて火花が散るパリィ / 0 = 受け止めてよろけるガード(比較用)
    float    SparkAmt;  // 火花の強さ(1.0)
    float    RecoilAmt;  // のけぞりの大きさ(1.0)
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


float3 shade(float2 uv, float ph, float on, float sparkAmt, float recoilAmt)
{
    float2 p = uv;
    float contact = exp(-abs(ph - 0.50) * 26.0);
    float swing = smoothstep(0.35, 0.50, ph) - smoothstep(0.62, 0.92, ph) * 0.85;
    float windup = smoothstep(0.05, 0.35, ph) * (1.0 - smoothstep(0.35, 0.50, ph));
    float recoil = smoothstep(0.50, 0.62, ph) * (1.0 - smoothstep(0.78, 0.98, ph));
    float3 col = lerp(float3(0.10, 0.11, 0.15), float3(0.22, 0.25, 0.32), p.y);
    col = lerp(col, float3(0.16, 0.14, 0.12), 1.0 - smoothstep(0.16, 0.18, p.y));
    float glow = exp(-length((p - float2(0.5, 0.62)) * float2(1.4, 1.0)) * 2.6);
    col += float3(0.30, 0.26, 0.20) * glow;
    // 守る側(左): 盾を構え、ガードでは押し込まれる
    float defX = 0.36 - (1.0 - on) * recoil * 0.07 * recoilAmt;
    float defLean = (1.0 - on) * recoil * 0.10;
    float3 defCol = float3(0.20, 0.42, 0.52);
    float defBody = capsule(p, float2(defX, 0.20), float2(defX - defLean, 0.58), 0.055);
    float defHead = circle(p, float2(defX - defLean - 0.01, 0.68), 0.062);
    float defLeg = min(capsule(p, float2(defX, 0.22), float2(defX - 0.09, 0.17), 0.04),
      capsule(p, float2(defX, 0.22), float2(defX + 0.10, 0.17), 0.04));
    float defShape = min(defBody, min(defHead, defLeg));
    col = lerp(col, defCol, 1.0 - smoothstep(0.0, 0.006, defShape));
    // 盾: 弧の帯
    float2 shieldC = float2(defX + 0.13, 0.50);
    float shieldD = abs(length((p - shieldC) * float2(1.0, 0.82)) - 0.17);
    float shield = (1.0 - smoothstep(0.018, 0.030, shieldD))
      * smoothstep(-0.05, 0.05, p.x - defX);
    col = lerp(col, float3(0.75, 0.62, 0.30), shield);
    // 敵(右): 振りかぶって斬り、パリィではのけぞる
    float atkX = 0.68 + on * recoil * 0.09 * recoilAmt;
    float atkLean = on * recoil * 0.16 - windup * 0.05;
    float3 atkCol = float3(0.58, 0.24, 0.20);
    float atkBody = capsule(p, float2(atkX, 0.20), float2(atkX + atkLean, 0.58), 0.055);
    float atkHead = circle(p, float2(atkX + atkLean + 0.01, 0.68), 0.062);
    float atkLeg = min(capsule(p, float2(atkX, 0.22), float2(atkX - 0.10, 0.17), 0.04),
      capsule(p, float2(atkX, 0.22), float2(atkX + 0.09, 0.17), 0.04));
    float atkShape = min(atkBody, min(atkHead, atkLeg));
    col = lerp(col, atkCol, 1.0 - smoothstep(0.0, 0.006, atkShape));
    // 剣: 振りかぶりから斬り下ろす
    float swordAng = lerp(2.35, 0.55, swing) + windup * 0.35 + on * recoil * 0.9;
    float2 hand = float2(atkX + atkLean - 0.10, 0.56);
    float2 tip = hand + float2(cos(swordAng), sin(swordAng)) * 0.34;
    float sword = capsule(p, hand, tip, 0.012);
    col = lerp(col, float3(0.88, 0.92, 0.97), 1.0 - smoothstep(0.0, 0.005, sword));
    // 火花: 接触点から放射状に
    float2 hit = float2(defX + 0.17, 0.58);
    float2 hp = p - hit;
    float sparkR = length(hp * float2(1.5, 1.0));
    float sparkA = atan2(hp.y, hp.x);
    float rays = pow(abs(sin(sparkA * 7.0 + 0.6)), 6.0);
    float spark = exp(-sparkR * 16.0) * (0.35 + rays) * contact * on * sparkAmt;
    col += float3(1.0, 0.78, 0.35) * spark * 2.2;
    col += float3(1.0, 0.95, 0.85) * exp(-sparkR * 34.0) * contact * on * sparkAmt * 1.6;
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, SparkAmt, RecoilAmt);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
