// 色が巡る照明(色相を回す)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。余弦のパレットで光の色を巡らせ、拡散と距離の減衰で白い面を染める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
    float3  LampPos;
    float   Ambient;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 world   : TEXCOORD0;
    float3 normalW : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.world = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
  float3 n = normalize(i.normalW);
  float hue = Time / Loop;
  float3 tint = 0.5 + 0.5 * cos(6.2831853 * float3(hue, hue + 0.33, hue + 0.67));
  float3 toP = i.world - LampPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.12 * dist * dist);
  float ndl = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  float3 col = float3(0.88, 0.87, 0.85) * Ambient + tint * (0.25 + 0.75 * ndl) * att * 1.5;
    return float4(col, 1.0);
}
