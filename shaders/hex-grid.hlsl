// 六角格子(HLSL / Shader Model 6.0)
// GLSL 版と同じ六角座標への変換で、セルの中心との距離から縁を出す。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Params : register(b0)
{
    float Phase;   // 位相(0..2π でループ)
    float Cells;   // 横方向のセル数
    float On;      // 比較用: 0 = 四角の格子
    float _pad0;
};

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    o.pos = float4(v.pos.xy, 0.0, 1.0);
    o.uv = v.uv;
    return o;
}

float Hash21(float2 p)
{
    return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453);
}

float4 PSMain(VSOut i) : SV_Target
{
    float2 p = (i.uv - 0.5) * float2(Cells, Cells * 0.625);
    float3 col;
    if (On < 0.5)
    {
        float2 g = abs(frac(p) - 0.5);
        float lineV = smoothstep(0.44, 0.5, max(g.x, g.y));
        col = lerp(float3(0.13, 0.16, 0.20), float3(0.55, 0.62, 0.70), lineV);
    }
    else
    {
        float2 r = float2(1.0, 1.7320508);
        float2 h = r * 0.5;
        float2 a = fmod(fmod(p, r) + r, r) - h;
        float2 b = fmod(fmod(p - h, r) + r, r) - h;
        float2 gv = dot(a, a) < dot(b, b) ? a : b;
        float2 id = p - gv;
        float d = max(abs(gv.x), abs(gv.x) * 0.5 + abs(gv.y) * 0.8660254);
        float edge = smoothstep(0.44, 0.5, d);
        float tint = Hash21(id);
        float3 cell = lerp(float3(0.10, 0.30, 0.34), float3(0.16, 0.55, 0.52), tint);
        float wave = 0.5 + 0.5 * sin(Phase - length(i.uv - 0.5) * 9.0);
        cell *= 0.75 + 0.45 * wave;
        col = lerp(cell, float3(0.92, 0.88, 0.78), edge);
    }
    return float4(col, 1.0);
}
