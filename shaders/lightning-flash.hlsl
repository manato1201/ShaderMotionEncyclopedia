// 稲光の閃光(短い二重の発光)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。主閃光と副閃光の指数減衰を明るさにし、閃光の方向からの拡散で影の向きを出す。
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
  float ph = Time - Loop * floor(Time / Loop);
  float flash = exp(-8.0 * abs(ph - 1.0)) + 0.55 * exp(-14.0 * abs(ph - 1.09));
  flash += exp(-8.0 * abs(ph - 3.0)) + 0.55 * exp(-14.0 * abs(ph - 3.09));
  flash += 0.8 * exp(-8.0 * abs(ph - 4.6)) + 0.44 * exp(-14.0 * abs(ph - 4.69));
  float3 L = normalize(float3(-0.55, 0.75, -0.35));
  float ndl = max(dot(n, L), 0.0);
  float fall = 1.0 / (1.0 + 0.06 * (i.world.x * i.world.x + i.world.z * i.world.z));
  float3 col = float3(0.55, 0.6, 0.7) * Ambient + float3(0.75, 0.82, 1.0) * flash * (0.25 + 0.75 * ndl) * fall * 1.5;
    return float4(col, 1.0);
}
