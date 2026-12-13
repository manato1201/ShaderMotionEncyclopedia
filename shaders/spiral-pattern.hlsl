// 渦巻き(角度と距離を混ぜる)(HLSL / Shader Model 6.0)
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

float2 FaceUV(float3 p, float3 n) {
  float3 a = abs(n);
  if (a.x >= a.y && a.x >= a.z) return p.zy;
  if (a.y >= a.z) return p.xz;
  return p.xy;
}


float2 Spiral(float2 uv, float arms) {
  float r = length(uv);
  float a = atan2(uv.y, uv.x);
  float f = frac((arms * a - r * 2.2) / 6.2831853);
  float v = smoothstep(0.4, 0.6, f);
  float edge = min(abs(f - 0.5), min(f, 1.0 - f));
  float lineV = 1.0 - smoothstep(0.0, 0.04, edge);
  return float2(v, lineV * 0.85);
}
float2 Pattern(float3 p, float3 n) {
  return Spiral(FaceUV(p, n), 3.0);
}
float2 PatternOff(float3 p, float3 n) {
  return Spiral(FaceUV(p, n), 0.0);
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
