// 高さで伸びて現れる(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: ワールドの高さがしきい値 Cut より上の画素を clip() で捨て、切り口のすぐ下の帯を光らせる。
// 裏面(切り口から見える内側)は帯の色で塗り、光る断面に見せる。ラスタライザーの裏面の間引きは切っておく。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Cut;            // しきい値の高さ(ワールドの y)
    float3   BaseColor;
    float    Band;           // 光る帯の幅(m)
    float3   EdgeColor;
    float    Glow;           // 帯の明るさ
    float3   LightDir;
    float    _pad0;
    float3   LightColor;
    float    _pad1;
    float3   SkyColor;
    float    _pad2;
    float3   GroundColor;
    float    _pad3;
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
    float3 posW    : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float4 PSMain(VSOut i, bool front : SV_IsFrontFace) : SV_Target
{
    clip(Cut - i.posW.y);                                         // 切り口より上は捨てる
    float edge = 1.0 - smoothstep(0.0, max(Band, 1e-4), Cut - i.posW.y);

    if (!front)
    {
        return float4(EdgeColor * Glow * 0.35, 1.0);              // 光る断面のふた
    }
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 48.0) * 0.25 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = BaseColor * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    col += EdgeColor * edge * edge * Glow;
    return float4(col, 1.0);
}
