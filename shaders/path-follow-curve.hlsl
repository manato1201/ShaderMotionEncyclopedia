// 曲線の道筋を進む(パス追従)を頂点シェーダーで動かす(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。主役の箱だけを時間の式で動かす。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Motion : register(b0)
{
    float4x4 WorldViewProj;
    float4x4 World;
    float    Time;    // 秒
    float    Loop;    // ループの長さ(秒)
    float2   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float  mask    : TEXCOORD1;
};


float uAt(float t) { float ph = fmod(t, Loop) / Loop; if (ph < 0.1) return 0.0; if (ph < 0.5) return smoothstep(0.1, 0.5, ph); if (ph < 0.6) return 1.0; return 1.0 - smoothstep(0.6, 1.0, ph); }

VSOut VSMain(VSIn v)
{
    float3 pos = v.pos;
    float mask = (abs(v.pos.x) < 0.31 && v.pos.y > 0.0 && v.pos.y < 1.61 && abs(v.pos.z) < 0.31) ? 1.0 : 0.0;
    float u = uAt(Time); float w = 1.0 - u; /* 制御点 (-1.7,0.7)(-0.7,-1.1)(0.8,1.0)(1.7,-0.5) の 3 次ベジェそのもの */ pos.x += mask * (w*w*w*-1.7 + 3.0*w*w*u*-0.7 + 3.0*w*u*u*0.8 + u*u*u*1.7); pos.z += mask * (w*w*w*0.7 + 3.0*w*w*u*-1.1 + 3.0*w*u*u*1.0 + u*u*u*-0.5);
    VSOut o;
    o.pos = mul(WorldViewProj, float4(pos, 1.0));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.mask = mask;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 baseCol = lerp(float3(0.55, 0.57, 0.60), float3(0.25, 0.85, 0.78), i.mask);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
