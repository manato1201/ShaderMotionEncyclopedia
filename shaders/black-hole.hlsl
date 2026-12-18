// ブラックホール(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 星空を中心へ引き込む歪み、回転する筋を持つ降着円盤(向こう側は上下の弧)、黒い円と縁の光の輪を重ねる。
// ph はループ内の位置(0..1)で、時間の係数はすべて整数周期。On = 0 が「ただの星空」、On = 1 が「円盤をまとったブラックホール」。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(10)
    float    On;            // 1 = 円盤をまとったブラックホール / 0 = ただの星空(比較用)
    float    DiskGlow;  // 円盤の明るさ(1.5)
    float    HoleRadius;  // 黒い円の半径(0.16)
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


float3 shade(float2 uv, float ph, float on, float diskGlow, float holeRadius)
{
    float2 p = (uv - 0.5) * float2(1.78, 1.0);
    float ang = ph * TAU;
    float r = length(p);
    // 星空(中心へ引き込む歪みを掛けた座標で引く)
    float2 sp = p * (1.0 + on * 0.55 * exp(-r * 3.2));
    float2 g = sp * 34.0;
    float2 cell = floor(g);
    float2 f = frac(g) - float2(0.5, 0.5);
    float rnd = hash21(cell);
    float2 offs = float2(hash21(cell + float2(13.13, 13.13)), hash21(cell + float2(41.41, 41.41))) - float2(0.5, 0.5);
    float sd = length(f - offs * 0.6);
    float star = exp(-sd * 9.0) * (rnd >= 0.90 ? 1.0 : 0.0) * (0.4 + 0.6 * frac(rnd * 5.7));
    float3 col = float3(0.008, 0.010, 0.022) + float3(0.05, 0.04, 0.10) * fbm(p * 2.2 + 4.0);
    col += float3(0.85, 0.90, 1.0) * star * 0.8;
    // 円盤: 楕円座標で半径を測る。向こう側は上下の弧として別に描く
    float tilt = 0.30;
    float2 q = float2(p.x, p.y / tilt);
    float qr = length(q);
    float qa = atan2(q.y, q.x);
    float streak = 0.55 + 0.45 * sin(qa * 3.0 + log(max(qr, 0.05)) * 14.0 - ang * 2.0
      + 2.2 * vnoise(float2(qa * 2.0, qr * 9.0 - ph * 4.0)));
    float diskBand = smoothstep(holeRadius * 1.25, holeRadius * 2.1, qr)
      * (1.0 - smoothstep(0.62, 0.95, qr));
    float doppler = 0.55 + 0.75 * clamp(-p.x * 1.6, -0.6, 1.0);
    float3 diskCol = lerp(float3(1.0, 0.45, 0.12), float3(1.0, 0.82, 0.55),
      clamp(1.4 - qr * 1.5, 0.0, 1.0));
    float disk = diskBand * streak * doppler;
    // 向こう側の弧: 黒い円の上下に回り込む
    float2 q2 = float2(p.x, (abs(p.y) - holeRadius * 0.92) / 0.55);
    float qr2 = length(q2);
    float arcBand = smoothstep(holeRadius * 1.05, holeRadius * 1.7, qr2)
      * (1.0 - smoothstep(0.55, 0.85, qr2));
    float arcStreak = 0.6 + 0.4 * sin(atan2(q2.y, q2.x) * 3.0 + log(max(qr2, 0.05)) * 12.0 - ang * 2.0);
    float arc = arcBand * arcStreak * (0.5 + 0.5 * doppler);
    col += diskCol * (disk + arc * 0.85) * diskGlow * on;
    // ジェット: 上下へ細く伸びる淡い光
    float jet = exp(-abs(p.x) * 26.0) * exp(-abs(p.y) * 2.6) * (0.7 + 0.3 * sin(ang * 3.0));
    col += float3(0.35, 0.55, 1.0) * jet * 0.35 * on;
    // 黒い円と縁の光の輪(最後に上書き)
    float hole = 1.0 - smoothstep(holeRadius * 0.98, holeRadius * 1.02, r);
    col = lerp(col, float3(0.0, 0.0, 0.0), hole * on);
    float ring = exp(-abs(r - holeRadius * 1.08) * 90.0);
    col += float3(1.0, 0.75, 0.45) * ring * 0.9 * on;
    // 手前側の円盤は黒い円を横切る(下半分をもう一度重ねる)
    float front = disk * (p.y <= 0.0 ? 1.0 : 0.0) * smoothstep(holeRadius * 0.7, holeRadius * 1.1, abs(p.x) + abs(p.y) * 2.0);
    col += diskCol * front * diskGlow * on * 0.9;
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ph = frc(Time / Loop);
    float3 col = shade(i.uv, ph, On, DiskGlow, HoleRadius);
    float fog = saturate((i.depth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog * 0.35);
    return float4(col, 1.0);
}
