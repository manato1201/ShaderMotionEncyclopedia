// 回り込む光(ラップ照明)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: diffuse = max((N·L + w) / (1 + w), 0)。ふつうの拡散との差(回り込んだ分)にだけ色味を混ぜる。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Wrap;          // 回り込みの量 w
    float3   BaseColor;
    float    Scatter;       // 回り込んだ分に色味を混ぜる割合
    float3   ScatterColor;
    float    WrapOn;        // 0 = ふつうの拡散 / 1 = ラップ照明
    float3   LightDir;      // 光へ向かう向き(ワールド)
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
    float3 N = normalize(i.normalW) * (front ? 1.0 : -1.0);
    float3 V = normalize(CameraPos - i.posW);
    float ndl = dot(N, LightDir);

    float lambert = max(ndl, 0.0);
    float w = max(Wrap, 0.0);
    float wrapped = max((ndl + w) / (1.0 + w), 0.0);
    float diffuse = lerp(lambert, wrapped, WrapOn);
    float extra = max(diffuse - lambert, 0.0);
    float3 tint = lerp(float3(1.0, 1.0, 1.0), ScatterColor, Scatter);

    float3 H = normalize(LightDir + V);
    float spec = pow(saturate(dot(N, H)), 32.0) * 0.12 * step(0.0, ndl);
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);

    float3 col = BaseColor * (ambient + LightColor * (diffuse - extra)) / 3.14159265;
    col += BaseColor * tint * LightColor * extra / 3.14159265;
    col += LightColor * spec;
    return float4(col, 1.0);
}
