// ゴボの模様光(型板の影を回す)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。極座標で花びらの模様を作り、回転角を時間で進めて模様を回す。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Loop;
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
  float rot = 3.1415927 * Time / Loop;
  float dx = i.world.x;
  float dz = i.world.z + 0.4;
  float r = sqrt(dx * dx + dz * dz);
  float ang = atan2(dz, dx) + rot;
  float petal = 0.5 + 0.5 * sin(ang * 6.0);
  float ring = smoothstep(0.25, 0.75, petal) * (1.0 - smoothstep(1.5, 2.3, r)) * smoothstep(0.05, 0.45, r);
  float pattern = ring; // 中心は円盤の影で暗い
  float3 L = normalize(float3(0.0, 1.0, 0.25));
  float ndl = max(dot(n, L), 0.0);
  float3 col = float3(0.85, 0.83, 0.79) * (Ambient + pattern * (0.3 + 0.7 * ndl) * 1.6) + float3(0.07, 0.04, 0.01) * pattern;
    return float4(col, 1.0);
}
