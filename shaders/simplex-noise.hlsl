// シンプレックスノイズ(斜めの格子)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。模様は物体の座標で取り、Pattern() が値と差し色の強さを返す。霧は省略。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Scale;      // 模様の細かさ
    float3   ColorA;
    float    Phase;      // 漂いの位相(ラジアン)
    float3   ColorB;
    float    On;         // 比較用: 0 = off / 1 = on
    float3   AccentColor;
    float    _pad0;
    float3   LightDir;   // 光へ向かう向き(ワールド)
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
};

float Hash13(float3 p) {
  p = frac(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return frac((p.x + p.y) * p.z);
}
float3 Hash33(float3 p) {
  p = frac(p * float3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return frac((p.xxy + p.yxx) * p.zyx);
}

float GNoise(float3 p) {
  float3 i = floor(p);
  float3 f = frac(p);
  float3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float n000 = dot(Hash33(i) * 2.0 - 1.0, f);
  float n100 = dot(Hash33(i + float3(1, 0, 0)) * 2.0 - 1.0, f - float3(1, 0, 0));
  float n010 = dot(Hash33(i + float3(0, 1, 0)) * 2.0 - 1.0, f - float3(0, 1, 0));
  float n110 = dot(Hash33(i + float3(1, 1, 0)) * 2.0 - 1.0, f - float3(1, 1, 0));
  float n001 = dot(Hash33(i + float3(0, 0, 1)) * 2.0 - 1.0, f - float3(0, 0, 1));
  float n101 = dot(Hash33(i + float3(1, 0, 1)) * 2.0 - 1.0, f - float3(1, 0, 1));
  float n011 = dot(Hash33(i + float3(0, 1, 1)) * 2.0 - 1.0, f - float3(0, 1, 1));
  float n111 = dot(Hash33(i + float3(1, 1, 1)) * 2.0 - 1.0, f - float3(1, 1, 1));
  return lerp(lerp(lerp(n000, n100, u.x), lerp(n010, n110, u.x), u.y),
             lerp(lerp(n001, n101, u.x), lerp(n011, n111, u.x), u.y), u.z) * 1.4;
}

float3 Mod289(float3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
float4 Mod289(float4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
float4 Permute(float4 x) { return Mod289(((x * 34.0) + 1.0) * x); }
float4 TaylorInvSqrt(float4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float SNoise(float3 v) {
  float2 C = float2(1.0 / 6.0, 1.0 / 3.0);
  float4 D = float4(0.0, 0.5, 1.0, 2.0);
  float3 i = floor(v + dot(v, C.yyy));
  float3 x0 = v - i + dot(i, C.xxx);
  float3 g = step(x0.yzx, x0.xyz);
  float3 l = 1.0 - g;
  float3 i1 = min(g.xyz, l.zxy);
  float3 i2 = max(g.xyz, l.zxy);
  float3 x1 = x0 - i1 + C.xxx;
  float3 x2 = x0 - i2 + C.yyy;
  float3 x3 = x0 - D.yyy;
  i = Mod289(i);
  float4 p = Permute(Permute(Permute(
      i.z + float4(0.0, i1.z, i2.z, 1.0))
      + i.y + float4(0.0, i1.y, i2.y, 1.0))
      + i.x + float4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  float3 ns = n_ * D.wyz - D.xzx;
  float4 j = p - 49.0 * floor(p * ns.z * ns.z);
  float4 x_ = floor(j * ns.z);
  float4 y_ = floor(j - 7.0 * x_);
  float4 x = x_ * ns.x + ns.yyyy;
  float4 y = y_ * ns.x + ns.yyyy;
  float4 h = 1.0 - abs(x) - abs(y);
  float4 b0 = float4(x.xy, y.xy);
  float4 b1 = float4(x.zw, y.zw);
  float4 s0 = floor(b0) * 2.0 + 1.0;
  float4 s1 = floor(b1) * 2.0 + 1.0;
  float4 sh = -step(h, float4(0.0, 0.0, 0.0, 0.0));
  float4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  float4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  float3 p0 = float3(a0.xy, h.x);
  float3 p1 = float3(a0.zw, h.y);
  float3 p2 = float3(a1.xy, h.z);
  float3 p3 = float3(a1.zw, h.w);
  float4 norm = TaylorInvSqrt(float4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  float4 m = max(0.6 - float4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, float4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}


float2 Pattern(float3 p, float3 n) {
  float v = clamp(SNoise(p) * 0.5 + 0.5, 0.0, 1.0);
  float lineV = 1.0 - smoothstep(0.0, 0.03, abs(v - 0.5));
  return float2(v, lineV * 0.8);
}
float2 PatternOff(float3 p, float3 n) {
  return float2(clamp(GNoise(p) * 0.5 + 0.5, 0.0, 1.0), 0.0);
}

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 objPos  : TEXCOORD0;
    float3 normalO : TEXCOORD1;
    float3 normalW : TEXCOORD2;
    float3 posW    : TEXCOORD3;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.normalO = v.normal;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 p = i.objPos * Scale + float3(sin(Phase), 0.0, cos(Phase) - 1.0) * 0.18;
    float3 nObj = normalize(i.normalO);
    float2 pat = On > 0.5 ? Pattern(p, nObj) : PatternOff(p, nObj);
    float3 albedo = lerp(ColorA, ColorB, saturate(pat.x));

    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 40.0) * 0.12 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = albedo * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    col = lerp(col, AccentColor * 1.9, saturate(pat.y));
    return float4(col, 1.0);
}
