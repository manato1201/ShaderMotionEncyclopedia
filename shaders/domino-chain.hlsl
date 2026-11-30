// ドミノの連鎖を頂点シェーダーで倒す(HLSL / Shader Model 6.0・インスタンス描画)
// 1 枚の板を Count 個インスタンス描画し、SV_InstanceID 番目の角度を閉じた式で決めて、前の下の辺を支点に +Z へ倒す。
//   θ = 90°·(τ / Fall)²、ただし次の板の角度 φ から決まる φ + asin((Spacing·cosφ − Thick) / Height) を超えない。
// 角度は最後の板から前へ順に決める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer DominoChain : register(b0)
{
    float4x4 ViewProj;
    float    Time;      // 秒
    float    Start;     // 最初の板が倒れ始める時刻
    float    Fall;      // ぶつからなければ倒れきるまでの秒数
    float    Height;
    float    Thick;
    float    Spacing;   // 支点どうしの間隔(+Z 方向に並ぶ)
    float    Count;
    float    _pad;
};

struct VSIn
{
    float3 pos    : POSITION;   // 板。支点(前の下の辺)が原点、本体は y = 0..Height・z = −Thick..0
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
    float  fallen : TEXCOORD1;
};

static const float HALF_PI = 1.5707963;

float RestAngle(float phi)
{
    return phi + asin(clamp((Spacing * cos(phi) - Thick) / Height, -1.0, 1.0));
}

float DominoAngle(uint k, float t)
{
    float delay = Fall * sqrt(RestAngle(0.0) / HALF_PI);
    float next = HALF_PI;
    float a = 0.0;
    uint last = (uint)Count - 1;
    for (int j = (int)last; j >= (int)k; j--)
    {
        float tau = clamp(t - Start - j * delay, 0.0, Fall);
        float freeA = HALF_PI * (tau / Fall) * (tau / Fall);
        float limit = j == (int)last ? HALF_PI : RestAngle(next);
        a = min(freeA, limit);
        next = a;
    }
    return a;
}

VSOut VSMain(VSIn v)
{
    float th = DominoAngle(v.id, Time);
    float c = cos(th), s = sin(th);
    // +X まわりに回す(+Y が +Z へ倒れる)
    float3 p = float3(v.pos.x, v.pos.y * c - v.pos.z * s, v.pos.y * s + v.pos.z * c);
    float3 n = float3(v.normal.x, v.normal.y * c - v.normal.z * s, v.normal.y * s + v.normal.z * c);
    p.z += v.id * Spacing;

    VSOut o;
    o.pos = mul(ViewProj, float4(p, 1.0));
    o.normal = n;
    o.fallen = th / HALF_PI;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.85, 0.82, 0.78), float3(1.0, 0.44, 0.38), i.fallen);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
