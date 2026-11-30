// つぶれと伸びを頂点シェーダーで付ける(HLSL / Shader Model 6.0・インスタンス描画)
// 中心の高さと縦の倍率 sy を時間だけで決め、頂点を (1/√sy, sy, 1/√sy) 倍する(体積を保つ)。
// SV_InstanceID ごとに強さを 0 / 0.5 / 1 倍にして並べる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer SquashStretch : register(b0)
{
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Height;        // 弾む高さ
    float    Radius;        // 球の半径
    float    Air;           // 空中の時間(秒)
    float    Contact;       // 接地の時間(秒)
    float    Stretch;       // 伸びの強さ
    float    Squash;        // つぶれの深さ
    float    Spacing;       // 並べる間隔
};

struct VSIn
{
    float3 pos    : POSITION;   // 球(中心が原点)
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
};

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float amount = i * 0.5;
    float period = Air + Contact;
    float x = fmod(Time, period);
    float y;
    float sy;
    if (x < Air)
    {
        float u = x / Air;
        y = Radius + Height * 4.0 * u * (1.0 - u);
        float speed = abs(1.0 - 2.0 * u);
        float ramp = smoothstep(0.0, 0.1, u) * (1.0 - smoothstep(0.9, 1.0, u));
        sy = 1.0 + amount * Stretch * speed * ramp;
    }
    else
    {
        float w = (x - Air) / Contact;
        sy = 1.0 - amount * Squash * sin(3.14159265 * w);
        y = Radius * sy;
    }
    float3 scale = float3(rsqrt(sy), sy, rsqrt(sy));
    float3 center = float3((i - 1.0) * Spacing, y, 0.0);

    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos * scale, 1.0));
    o.normal = normalize(v.normal / scale);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    return float4(float3(1.0, 0.43, 0.38) * (0.2 + 0.8 * ndl), 1.0);
}
