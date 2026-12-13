// 逆光の上昇(影が縮んでいく)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。三角波で光の高さを往復させ、拡散と距離の減衰で逆光の明るさを出す。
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
  float u = Time / Loop;
  float tri = 1.0 - abs(1.0 - 2.0 * (u - floor(u)));
  float h = 0.4 + 2.2 * tri;
  float3 lampPos = float3(0.0, h, -4.2);
  float3 toP = i.world - lampPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.05 * dist * dist);
  float ndl = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  float halo = exp(-(i.world.x * i.world.x + (i.world.y - h) * (i.world.y - h)) * 0.8);
  float3 col = float3(0.82, 0.8, 0.76) * Ambient + float3(1.0, 0.72, 0.42) * (ndl * att * 1.4 + halo * 0.35);
    return float4(col, 1.0);
}
