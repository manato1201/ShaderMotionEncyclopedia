// ピント送り(HLSL / Shader Model 6.0)
// VSMain / PSMain: 物を描くときに、焦点の距離 zf を時間で送り、錯乱円の半径 c = Blur · |1/zf − 1/z| を色のにじみとして近似する(GLSL 版と同じ)。
// VSFull / PSGather: 本来のポスト処理。描いた絵と深度を受け取り、各画素のまわりを黄金角で 48 点取り、
// 「その点のボケがこの画素まで届くか」で重みを付けて平均する(手前のボケはピントの合った物の上へにじむ)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain
// @verify vs_6_0 VSFull
// @verify ps_6_0 PSGather

cbuffer RackFocus : register(b0)
{
    float4x4 World;
    float4x4 View;
    float4x4 Proj;
    float    Time;          // 秒
    float    FocusNear;     // 手前の焦点の奥行き
    float    FocusFar;      // 奥の焦点の奥行き
    float    Blur;          // ボケの強さ(画素 · m。画面の高さ 800px のとき)
    float    MaxR;          // ボケの半径の上限(画素。同上)
    float    Near;          // カメラの near / far(深度を奥行きに戻す)
    float    Far;
    float    _pad0;
    float2   Resolution;    // 画面の画素数
    float2   _pad1;
};

Texture2D    SceneColor : register(t0);
Texture2D    SceneDepth : register(t1);
SamplerState Linear     : register(s0);
SamplerState Point      : register(s1);

float FocusProgress(float t)
{
    float x = fmod(t, 8.0);
    return x < 4.0 ? smoothstep(1.5, 3.0, x) : 1.0 - smoothstep(5.5, 7.0, x);
}

float FocusDistance()
{
    return lerp(FocusNear, FocusFar, FocusProgress(Time));
}

float Coc(float z, float zf)
{
    return min(Blur * abs(1.0 / zf - 1.0 / z), MaxR);
}

// ---- 物を描くときの近似 ----
struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float  depth   : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    float4 viewPos = mul(View, mul(World, float4(v.pos, 1.0)));
    VSOut o;
    o.pos = mul(Proj, viewPos);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.depth = -viewPos.z;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float blur = Coc(i.depth, FocusDistance()) / MaxR;
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = float3(0.89, 0.87, 0.84) * (0.15 + 0.85 * ndl);
    col = lerp(col, float3(0.89, 0.87, 0.84) * 0.42, blur * 0.85);
    return float4(col, 1.0);
}

// ---- 本来のポスト処理 ----
struct FullOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

FullOut VSFull(uint id : SV_VertexID)
{
    float2 p = float2((id << 1) & 2, id & 2);
    FullOut o;
    o.uv = p;
    o.pos = float4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
    return o;
}

// D3D の深度(0..1)から奥行きへ
float LinearDepth(float2 uv)
{
    float d = SceneDepth.SampleLevel(Point, uv, 0).r;
    return Near * Far / (Far - d * (Far - Near));
}

float4 PSGather(FullOut i) : SV_Target
{
    float zf = FocusDistance();
    float k = Resolution.y / 800.0;
    float zc = LinearDepth(i.uv);
    float cc = Coc(zc, zf) * k;
    float R = MaxR * k;
    float3 acc = SceneColor.SampleLevel(Linear, i.uv, 0).rgb;
    float wsum = 1.0;
    [loop]
    for (int n = 0; n < 48; n++)
    {
        float fi = (float)n + 0.5;
        float r = sqrt(fi / 48.0) * R;
        float a = fi * 2.39996323;
        float2 uv = saturate(i.uv + float2(cos(a), sin(a)) * r / Resolution);
        float zs = LinearDepth(uv);
        float cs = Coc(zs, zf) * k;
        float spread = zs < zc ? cs : min(cs, cc);
        float w = saturate(spread - r + 1.0);
        acc += SceneColor.SampleLevel(Linear, uv, 0).rgb * w;
        wsum += w;
    }
    return float4(acc / wsum, 1.0);
}
