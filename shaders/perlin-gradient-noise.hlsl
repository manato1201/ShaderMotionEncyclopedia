// パーリンノイズ(勾配の補間)(HLSL / Shader Model 6.0)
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

float VNoise(float3 p) {
  float3 i = floor(p);
  float3 f = frac(p);
  float3 u = f * f * (3.0 - 2.0 * f);
  float a = lerp(Hash13(i), Hash13(i + float3(1, 0, 0)), u.x);
  float b = lerp(Hash13(i + float3(0, 1, 0)), Hash13(i + float3(1, 1, 0)), u.x);
  float c = lerp(Hash13(i + float3(0, 0, 1)), Hash13(i + float3(1, 0, 1)), u.x);
  float d = lerp(Hash13(i + float3(0, 1, 1)), Hash13(i + float3(1, 1, 1)), u.x);
  return lerp(lerp(a, b, u.y), lerp(c, d, u.y), u.z);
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


float2 Pattern(float3 p, float3 n) {
  float v = clamp(GNoise(p) * 0.5 + 0.5, 0.0, 1.0);
  float lineV = 1.0 - smoothstep(0.0, 0.03, abs(v - 0.5));
  return float2(v, lineV * 0.8);
}
float2 PatternOff(float3 p, float3 n) {
  return float2(VNoise(p), 0.0);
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
