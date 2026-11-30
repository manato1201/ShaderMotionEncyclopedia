// ボロノイ(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 周りの 3×3×3 マスの特徴点との距離から F1・F2 を求め、F2 − F1 の小さい所を境目の線にする。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。模様は物体の座標で取る。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Scale;         // 1 単位あたりのマスの数
    float3   CellA;
    float    EdgeWidth;     // 境目の幅(F2 − F1)
    float3   CellB;
    float    Jitter;        // 特徴点の散らばり
    float3   EdgeColor;
    float    Phase;         // 特徴点が回る位相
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

float3 Hash33(float3 p)
{
    p = float3(dot(p, float3(127.1, 311.7, 74.7)), dot(p, float3(269.5, 183.3, 246.1)), dot(p, float3(113.5, 271.9, 124.6)));
    return frac(sin(p) * 43758.5453123);
}

float3 Feature(float3 n)
{
    return 0.5 + 0.5 * Jitter * sin(Phase + 6.28318530718 * Hash33(n));
}

float2 Voronoi(float3 x, out float3 nearest)
{
    float3 n = floor(x);
    float3 f = frac(x);
    float f1 = 8.0;
    float f2 = 8.0;
    nearest = n;
    [unroll]
    for (int k = -1; k <= 1; k++)
    [unroll]
    for (int j = -1; j <= 1; j++)
    [unroll]
    for (int i = -1; i <= 1; i++)
    {
        float3 g = float3(i, j, k);
        float3 r = g + Feature(n + g) - f;
        float d = dot(r, r);
        if (d < f1) { f2 = f1; f1 = d; nearest = n + g; }
        else if (d < f2) { f2 = d; }
    }
    return sqrt(float2(f1, f2));
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 cell;
    float2 F = Voronoi(i.objPos * Scale, cell);
    float tone = Hash33(cell + 7.0).x;
    float3 albedo = lerp(CellA, CellB, tone) * (0.75 + 0.25 * smoothstep(0.0, 0.6, F.x));
    float edge = 1.0 - smoothstep(0.0, max(EdgeWidth, 1e-4), F.y - F.x);

    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 40.0) * 0.15 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = albedo * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    col = lerp(col, EdgeColor * 2.2, edge);
    return float4(col, 1.0);
}
