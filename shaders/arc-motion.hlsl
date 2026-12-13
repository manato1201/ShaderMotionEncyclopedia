// 弧を描く動きを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 物の x 位置から進み具合 u を求め、円弧の高さぶんだけ y を持ち上げる。
// 弦は A(-1.6, 1.0) から B(1.6, 1.0)、弧の高さは 0.9、半径 R=(1.6²+0.9²)/(2·0.9)=1.87。
// 明るい帯が Time に合わせて軌跡の上を往復し、主役の位置を示す。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer ArcMotion : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループの長さ(秒。6)
    float    On;            // 1 = 弧、0 = 直線
    float    HalfSpan;      // 弦の半分(1.6)
    float    ArcHeight;     // 弧の高さ(0.9)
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
    float  u       : TEXCOORD1;
    float  head    : TEXCOORD2;
};

// 6 秒ループの進み具合: 止まる → 進む → 止まる → 戻る(割合で書く)
float Progress(float t)
{
    float x = fmod(t, Loop) / Loop;
    float go = smoothstep(0.1, 0.5, x);
    float back = smoothstep(0.6, 1.0, x);
    return x < 0.6 ? go : 1.0 - back;
}

VSOut VSMain(VSIn v)
{
    float4 world = mul(World, float4(v.pos, 1.0));
    // x 位置を進み具合 u(0..1)へ写す
    float u = saturate((world.x + HalfSpan) / (2.0 * HalfSpan));
    // 円弧: 半径 R と中心角の半分 θ から、弦の上の高さを求める
    float r = (HalfSpan * HalfSpan + ArcHeight * ArcHeight) / (2.0 * ArcHeight);
    float xc = lerp(-HalfSpan, HalfSpan, u);
    // 円の方程式そのもの: 弦からの高さ = (h - r) + sqrt(r^2 - x^2)
    float lift = (ArcHeight - r) + sqrt(max(r * r - xc * xc, 0.0));
    world.y += lift * On;

    VSOut o;
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.u = u;
    o.head = Progress(Time);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = float3(0.85, 0.82, 0.78) * (0.15 + 0.85 * ndl);
    // 主役の位置(head)に近い所だけ琥珀色に光らせる
    float band = 1.0 - smoothstep(0.0, 0.14, abs(i.u - i.head));
    col = lerp(col, float3(1.0, 0.69, 0.34) * 1.8, band);
    return float4(col, 1.0);
}
