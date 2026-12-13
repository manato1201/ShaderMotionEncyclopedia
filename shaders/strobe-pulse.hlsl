// ストロボの断続光(動きを止めて見せる)をピクセルシェーダーで照らす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。位相の小数部で点灯と消灯を切り替える方形波を明るさにし、中心からの距離で落とす。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightMove : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;        // 秒
    float   Hz;
    float   Duty;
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
  float ph = Time * Hz;
  float onPulse = 1.0 - smoothstep(Duty - 0.02, Duty + 0.02, ph - floor(ph));
  float3 L = normalize(float3(0.3, 0.85, 0.45));
  float ndl = max(dot(n, L), 0.0);
  float fall = 1.0 / (1.0 + 0.08 * (i.world.x * i.world.x + i.world.z * i.world.z));
  float3 col = float3(0.84, 0.82, 0.78) * (Ambient + onPulse * (0.3 + 0.7 * ndl) * fall * 1.5);
    return float4(col, 1.0);
}
