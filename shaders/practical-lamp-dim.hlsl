// 卓上ランプの調光(暗くなるほど赤みが増す)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。三角波の調光係数で明るさを落とし、色を暖かい橙へ寄せる。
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
  float u = Time / Loop;
  float tri = 1.0 - abs(1.0 - 2.0 * (u - floor(u)));
  float level = 0.18 + 0.82 * tri;
  float3 tint = lerp(float3(1.0, 0.54, 0.24), float3(1.0, 0.85, 0.66), level);
  float3 toP = i.world - LampPos;
  float dist = length(toP);
  float att = 1.0 / (1.0 + 0.16 * dist * dist);
  float ndl = max(dot(n, -toP / max(dist, 0.001)), 0.0);
  float3 col = float3(0.82, 0.8, 0.76) * Ambient + tint * level * att * (0.3 + 0.7 * ndl) * 1.8;
    return float4(col, 1.0);
}
