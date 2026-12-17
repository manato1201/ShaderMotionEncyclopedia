// Akimaスプライン(外れ点に引きずられにくい)(HLSL / Shader Model 6.0)
// GLSL 版と同じ干渉模様の計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。
// 時間は位相 ph = frac(Time / Loop) で使い、係数は整数周期(Cycles)なのでループの頭と尻が一致する。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Freq;
    float Cycles;
    float Amp;
    float3 ColorA;
    float _pad0;
    float3 ColorB;
    float _pad1;
    float3 ColorC;
    float _pad2;
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };
VSOut VSMain(VSIn In)
{
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(In.pos, 1.0)));
    Out.uv = In.uv;
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    float2 p = In.uv - 0.5;
    float r = length(p) * 2.0;
    float ang = atan2(p.y, p.x);
    float ph = frac(Time / Loop);
    float v = 0.5 + 0.5 * sin((In.uv.x * Freq + sin(In.uv.y * Freq * 1.7 + ph * Cycles * TAU) * 1.6) * TAU) * sin((In.uv.y * Freq * 0.8 - ph * Cycles) * TAU); v = clamp(v, 0.0, 1.0);
    float3 pat3 = lerp(ColorA, ColorB, smoothstep(0.15, 0.85, v));
    pat3 = lerp(pat3, ColorC, smoothstep(0.82, 0.98, v) * 0.85);
    float3 base = lerp(ColorA * 0.22, ColorA * 0.38, In.uv.y);
    return float4(lerp(base, pat3, On), 1.0);
}
