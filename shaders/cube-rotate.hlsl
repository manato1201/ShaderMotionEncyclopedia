// 立方体の回転転換(HLSL / Shader Model 6.0)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain
cbuffer CubeRotate : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;
    float    Loop;
    float2   _pad;
};
struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; };
struct VSOut { float4 pos : SV_Position; float3 normalW : TEXCOORD0; float face : TEXCOORD1; };
float Progress(float t)
{
    float x = fmod(t, Loop);
    return x < 3.0 ? smoothstep(1.8, 3.0, x) : 1.0 + smoothstep(4.8, 6.0, x);
}
VSOut VSMain(VSIn input)
{
    float u = Progress(Time);
    float a = -1.5707963 * u;
    float c = cos(a);
    float s = sin(a);
    float4 world = mul(World, float4(input.pos, 1.0));
    // rotation.y = a と同じ向き
    world.xz = float2(c * world.x + s * world.z, -s * world.x + c * world.z);
    float3 n = normalize(mul((float3x3)World, input.normal));
    VSOut output;
    output.pos = mul(ViewProj, world);
    output.normalW = float3(c * n.x + s * n.z, n.y, -s * n.x + c * n.z);
    output.face = step(0.5, frac(u * 0.5 + 0.25));
    return output;
}
float4 PSMain(VSOut input) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = max(dot(normalize(input.normalW), L), 0.0);
    float3 base = lerp(float3(1.0, 0.69, 0.34), float3(0.25, 0.85, 0.78), input.face);
    return float4(base * (0.25 + 0.75 * ndl), 1.0);
}
