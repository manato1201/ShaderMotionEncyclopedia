// サインのプラズマ(HLSL / Shader Model 6.0)
// GLSL 版と同じ sin 3 本の和を、cos の周期の色の表で引く。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Phase;      // 位相(0..2π でループ)
    float3   BaseColor;
    float    Scale;      // sin の周波数
    float3   LightDir;
    float    On;         // 比較用: 0 = 単色
    float3   LightColor;
    float    _pad0;
    float3   SkyColor;
    float    _pad1;
    float3   GroundColor;
    float    _pad2;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 objPos  : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 posW    : TEXCOORD2;
};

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

float4 PSMain(VSOut i) : SV_Target
{
    float3 p = i.objPos * Scale;
    float v = sin(p.x + Phase)
            + sin(p.y * 1.3 - Phase)
            + sin((p.x + p.y) * 0.7 + Phase * 2.0);
    v /= 3.0;
    float3 plasma = 0.5 + 0.5 * cos(6.2831853 * (v * 0.5 + float3(0.0, 0.33, 0.67)));
    float3 albedo = lerp(BaseColor, plasma, On);

    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = max(dot(N, LightDir), 0.0);
    float spec = pow(max(dot(N, H), 0.0), 48.0) * 0.2 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = albedo * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    return float4(col, 1.0);
}
