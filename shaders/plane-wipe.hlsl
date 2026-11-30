// 平面で切るワイプ(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 符号つき距離 dist = dot(P, n) − d が正の画素を clip() で捨て、切り口のすぐ手前を発光させる。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Offset;        // 平面の位置 d
    float3   PlaneN;        // 平面の法線(単位)
    float    EdgeWidth;     // 光る帯の幅
    float3   BaseColor;
    float    EdgeGlow;
    float3   EdgeColor;
    float    _pad0;
    float3   LightDir;      // 光へ向かう向き(ワールド)
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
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
    float dist = dot(i.posW, PlaneN) - Offset;
    clip(-dist);                                            // dist > 0(平面の先)は捨てる
    float edge = 1.0 - smoothstep(0.0, max(EdgeWidth, 1e-4), -dist);

    float3 N = normalize(i.normalW) * (front ? 1.0 : -1.0);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 40.0) * 0.2 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 baseCol = BaseColor * (front ? 1.0 : 0.25);
    float3 col = baseCol * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    col += EdgeColor * edge * edge * EdgeGlow;
    return float4(col, 1.0);
}
