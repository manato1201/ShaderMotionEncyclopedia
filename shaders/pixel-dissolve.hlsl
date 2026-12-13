// ピクセル化して消える(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Progress;
    float3   BaseColor;
    float    Cell;
    float3   AccentColor;
    float    Fade;
    float3   LightDir;
    float    _pad0;
    float3   LightColor;
    float    _pad1;
    float3   SkyColor;
    float    _pad2;
    float3   GroundColor;
    float    _pad3;
};

struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; };
struct VSOut { float4 pos : SV_Position; float3 objPos : TEXCOORD0; float3 normalW : TEXCOORD1; float3 posW : TEXCOORD2; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float Hash13(float3 p)
{
    p = frac(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return frac((p.x + p.y) * p.z);
}

float3 Shade(float3 normalW, float3 posW, float accentMix)
{
    float3 N = normalize(normalW);
    float3 V = normalize(CameraPos - posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 48.0) * 0.25 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = BaseColor * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    return col + AccentColor * accentMix;
}

float4 PSMain(VSOut i) : SV_Target
{
    float alpha = 1.0;
    float edge = 0.0;
    if (Fade > 0.5) {
        alpha = 1.0 - Progress;
        clip(alpha - 0.004);
    } else {
        float n = Hash13(floor(i.objPos / Cell));
        clip(n - Progress - 1e-4);
        edge = (1.0 - smoothstep(Progress, Progress + 0.04, n)) * smoothstep(0.0, 0.04, Progress);
    }
    return float4(Shade(i.normalW, i.posW, edge * 0.35), alpha);
}
