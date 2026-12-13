// 発光の脈動(呼吸する光)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。cos の脈動を光の強さにし、発光体の中心からの距離で反射を落とす。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
    float3  OrbPos;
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
  float level = 0.775 + 0.225 * cos(6.2831853 * Time / Loop);
  float3 toP = i.world - OrbPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.22 * dist * dist);
  float ndl = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  float3 glow = float3(0.35, 0.85, 0.78);
  float3 col = float3(0.82, 0.8, 0.76) * Ambient + glow * level * att * (0.3 + 0.7 * ndl) * 1.7;
    return float4(col, 1.0);
}
