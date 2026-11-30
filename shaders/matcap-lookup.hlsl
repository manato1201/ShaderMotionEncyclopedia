// マットキャップ(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 視点空間の法線を、視線に垂直な 2 軸で測った xy を球の絵の座標にして色を取る。
// エンジンに依存しない形(定数バッファ+テクスチャ+頂点/ピクセルシェーダー)。WorldView は拡大縮小が均一な前提で法線にも使う。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 WorldView;
    float4x4 Proj;
    float    Mix;       // 拡散とマットキャップを混ぜる割合(このシェーダーはマットキャップだけなので明るさの比較用)
    float    Gain;      // マットキャップの明るさ
    float    ViewFix;   // 0 = 法線の xy をそのまま / 1 = 視線に垂直な 2 軸で測り直す
    float    _pad0;
    float3   BaseColor; // 混ぜる相手の色
    float    _pad1;
};

Texture2D    Matcap  : register(t0);
SamplerState LinearClamp : register(s0);

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 viewN   : TEXCOORD0;
    float3 viewPos : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 view = mul(WorldView, float4(v.pos, 1.0));
    o.pos = mul(Proj, view);
    o.viewN = normalize(mul((float3x3)WorldView, v.normal));
    o.viewPos = view.xyz;
    return o;
}

float2 MatcapUv(float3 n, float3 viewPos, float fix)
{
    float2 plain = n.xy;
    float3 v = normalize(-viewPos);
    float3 x = normalize(float3(v.z, 0.0, -v.x));
    float3 y = cross(v, x);
    float2 fixed2 = float2(dot(x, n), dot(y, n));
    float2 uv = lerp(plain, fixed2, fix) * 0.495 + 0.5;
    return float2(uv.x, 1.0 - uv.y);   // DirectX のテクスチャは上が v = 0
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 n = normalize(i.viewN);
    float3 cap = Matcap.Sample(LinearClamp, MatcapUv(n, i.viewPos, ViewFix)).rgb * Gain;
    float3 col = lerp(BaseColor, cap, saturate(Mix));
    return float4(col, 1.0);
}
