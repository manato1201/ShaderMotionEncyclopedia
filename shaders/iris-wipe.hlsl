// アイリス(円で閉じて開く)をポスト処理で(HLSL / Shader Model 6.0)
// 画面全体の三角形を描き、2 つの場面の絵(SceneA・SceneB)のうち今の場面を出して、主役を中心にした円の外を塗りつぶす。
// 主役の画面上の位置は、主役の世界座標を ViewProj で写して求める(カメラが動いても主役を追う)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer IrisWipe : register(b0)
{
    float4x4 ViewProj;      // 撮影カメラ
    float3   Center;        // 主役の世界座標
    float    Time;          // 秒
    float3   InkColor;      // 円の外の色
    float    Loop;          // ループの長さ(秒)
    float    Aspect;        // 画面の横 / 縦
    float3   _pad;
};

Texture2D    SceneA  : register(t0);
Texture2D    SceneB  : register(t1);
SamplerState Linear  : register(s0);

struct VSOut
{
    float4 pos : SV_Position;
    float2 ndc : TEXCOORD0;
};

// 頂点バッファなしで画面全体を覆う三角形(頂点番号 0, 1, 2)
VSOut VSMain(uint id : SV_VertexID)
{
    float2 p = float2((id << 1) & 2, id & 2);
    VSOut o;
    o.ndc = p * 2.0 - 1.0;
    o.pos = float4(o.ndc, 0.0, 1.0);
    return o;
}

float InOutCubic(float x)
{
    x = saturate(x);
    return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
}

float OpenAt(float x)
{
    if (x >= 2.0 && x < 3.7) return 1.0 - InOutCubic((x - 2.0) / 1.4);
    if (x >= 3.7 && x < 5.1) return InOutCubic((x - 3.7) / 1.4);
    if (x >= 7.0 && x < 8.7) return 1.0 - InOutCubic((x - 7.0) / 1.4);
    if (x >= 8.7) return InOutCubic((x - 8.7) / 1.3);
    return 1.0;
}

float4 PSMain(VSOut i) : SV_Target
{
    float x = fmod(Time, Loop);
    bool sceneB = x >= 3.55 && x < 8.55;
    float2 uv = float2(i.ndc.x * 0.5 + 0.5, 0.5 - i.ndc.y * 0.5);   // D3D のテクスチャは上が 0
    float3 col = sceneB ? SceneB.Sample(Linear, uv).rgb : SceneA.Sample(Linear, uv).rgb;

    float4 c = mul(ViewProj, float4(Center, 1.0));
    float2 center = c.xy / c.w;
    float2 k = float2(Aspect, 1.0);
    float far = max(max(length((float2(-1, -1) - center) * k), length((float2(1, -1) - center) * k)),
                    max(length((float2(-1, 1) - center) * k), length((float2(1, 1) - center) * k)));
    float r = OpenAt(x) * far;
    float d = length((i.ndc - center) * k);
    float aa = fwidth(d);
    float outside = smoothstep(r - aa, r + aa, d);
    return float4(lerp(col, InkColor, outside), 1.0);
}
