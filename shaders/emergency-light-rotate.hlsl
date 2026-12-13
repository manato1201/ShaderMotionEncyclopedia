// 回転灯(警報の光が壁を巡る)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。回転する光の束の方向から円錐を出し、弱い副光束を反対側に重ねる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
    float3  BeaconPos;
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
  float az = 6.2831853 * Time / Loop;
  float3 dirMain = normalize(float3(sin(az), -0.35, cos(az)));
  float3 dirSub = normalize(float3(-sin(az), -0.35, -cos(az)));
  float3 toP = normalize(i.world - BeaconPos);
  float coneMain = smoothstep(cos(radians(26.0)), cos(radians(14.0)), dot(toP, dirMain));
  float coneSub = smoothstep(cos(radians(26.0)), cos(radians(14.0)), dot(toP, dirSub));
  float ndl = max(dot(n, -toP), 0.0);
  float beam = coneMain + 0.35 * coneSub;
  float3 col = float3(0.82, 0.8, 0.77) * (Ambient + 0.12 * ndl) + float3(1.0, 0.16, 0.1) * beam * (0.3 + 0.7 * ndl) * 1.6;
    return float4(col, 1.0);
}
