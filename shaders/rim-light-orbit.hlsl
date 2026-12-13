// リムライトの周回(輪郭の光が移る)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。視線と法線のなす角で輪郭を出し、後ろを振れる光の方位で偏りを付ける。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
    float   Swing;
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
  float az = 3.1415927 + Swing * cos(6.2831853 * Time / Loop);
  float3 lampPos = float3(3.2 * sin(az), 1.9, 3.2 * cos(az));
  float3 viewDir = normalize(float3(-i.world.x, 1.4 - i.world.y, 6.0 - i.world.z));
  float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
  float3 toP = i.world - lampPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.1 * dist * dist);
  float back = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  float3 col = float3(0.8, 0.79, 0.76) * Ambient + float3(0.62, 0.85, 1.0) * rim * (0.25 + 0.75 * back) * att * 2.2;
    return float4(col, 1.0);
}
