// 網点・ディザ(HLSL / Shader Model 6.0。画面効果のピクセルシェーダー)
// GLSL 版と同じ計算: 描いた絵を升目ごとに読み、明るさを 4×4 の Bayer 行列のしきい値と比べて量子化する。
// 全画面の三角形(SV_VertexID から作る)で描く想定。絵は線形の HDR を受け取る。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

Texture2D    SceneTex   : register(t0);
SamplerState PointClamp : register(s0);

cbuffer PostParams : register(b0)
{
    float2 Res;          // 絵の画素数
    float  CellSize;     // 升目の大きさ(画素)
    float  Levels;       // 階調の数(2 = 白黒)
    float3 Paper;        // 紙の色(線形)
    float  Exposure;     // 明るさを 0..1 に収める露出
    float3 Ink;          // インクの色(線形)
    float  DitherOn;     // 0 = なめらかな階調 / 1 = Bayer
};

static const float BAYER[16] =
{
     0.0,  8.0,  2.0, 10.0,
    12.0,  4.0, 14.0,  6.0,
     3.0, 11.0,  1.0,  9.0,
    15.0,  7.0, 13.0,  5.0
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

// 全画面を覆う 1 枚の三角形(頂点 3 つ)
VSOut VSMain(uint id : SV_VertexID)
{
    VSOut o;
    float2 uv = float2((id << 1) & 2, id & 2);
    o.pos = float4(uv * float2(2.0, -2.0) + float2(-1.0, 1.0), 0.0, 1.0);
    o.uv = float2(uv.x, 1.0 - uv.y);   // GLSL 版と同じく下が 0
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float2 cells = Res / max(CellSize, 1.0);
    float2 cell = floor(i.uv * cells);
    float2 uv = (cell + 0.5) / cells;
    float3 c = SceneTex.SampleLevel(PointClamp, float2(uv.x, 1.0 - uv.y), 0).rgb;   // テクスチャは上が 0
    float lum = dot(c, float3(0.2126, 0.7152, 0.0722));
    float l = pow(1.0 - exp(-lum * Exposure), 1.0 / 2.2);

    float v;
    if (DitherOn > 0.5)
    {
        uint idx = (uint)(cell.x - 4.0 * floor(cell.x * 0.25)) + (uint)(cell.y - 4.0 * floor(cell.y * 0.25)) * 4;
        float threshold = (BAYER[idx] + 0.5) / 16.0;
        float n = max(Levels - 1.0, 1.0);
        v = floor(l * n + threshold) / n;
    }
    else
    {
        v = l;
    }
    return float4(lerp(Ink, Paper, saturate(v)), 1.0);
}
