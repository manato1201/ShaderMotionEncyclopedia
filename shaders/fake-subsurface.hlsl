// 疑似の透過光(薄い部分が光る)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    On;            // 1 = この技法を使う / 0 = 使わない
    float3   BaseColor;
    float    _pad0;
    float3   LightDir;      // 光へ向かう向き(ワールド)
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
    float3   TransColor;
    float    TransPower;
    float3   BackDir;
    float    TransStrength;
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
    float3x3 m = (float3x3)World;
    // 余因子行列(= det × 逆転置)で法線を移す。非一様スケールでも向きが正しい。
    // HLSL の m[i] は行なので、列を取り出してから外積を取る
    float3 c0 = float3(m[0][0], m[1][0], m[2][0]);
    float3 c1 = float3(m[0][1], m[1][1], m[2][1]);
    float3 c2 = float3(m[0][2], m[1][2], m[2][2]);
    o.normalW = normalize(cross(c1, c2) * v.normal.x + cross(c2, c0) * v.normal.y + cross(c0, c1) * v.normal.z);
    o.posW = world.xyz;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 L = normalize(LightDir);
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float diff = saturate(dot(N, L));
    float3 back = normalize(BackDir);
    float3 through = normalize(-back + N * 0.35);
    float edge = pow(1.0 - saturate(dot(N, V)), 1.5);
    float trans = pow(saturate(dot(V, through)), TransPower) * TransStrength * (0.25 + 0.75 * edge);
    float3 col = BaseColor * (ambient + LightColor * diff) / 3.14159265
               + TransColor * trans * On;
    return float4(col, 1.0);
}
