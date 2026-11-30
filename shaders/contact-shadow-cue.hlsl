// 接地の影をシェーダーで出す(HLSL / Shader Model 6.0)
// 頂点シェーダーで被写体を浮き沈みさせ、ピクセルシェーダーで床に「球による遮蔽」を解析的に計算する。
// 遮蔽 occ = cosθ · (r / |d|)²。球が床に近いほど影は小さく濃く、離れるほど広く薄くなる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer ContactShadow : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   SubjectHalf;   // 被写体の箱の半分の大きさ(原点に立つ)
    float    Time;          // 秒
    float    Loop;          // ループの長さ(秒)
    float    MaxHeight;     // 最大の高さ
    float    OccRadius;     // 遮蔽の球の半径
    float    Strength;      // 影の強さ
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 world   : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float  subject : TEXCOORD2;
};

float HeightAt(float t)
{
    return MaxHeight * (0.5 - 0.5 * cos(6.2831853 * t / Loop));
}

float SphereOcclusion(float3 p, float3 n, float3 c, float r)
{
    float3 d = c - p;
    float l = length(d);
    return max(dot(n, d / l), 0.0) * (r * r) / (l * l);
}

VSOut VSMain(VSIn v)
{
    float3 p = v.pos;
    float isSubject = step(abs(p.x), SubjectHalf.x) * step(abs(p.z), SubjectHalf.z) * step(-0.001, p.y);
    p.y += isSubject * HeightAt(Time);
    float4 world = mul(World, float4(p, 1.0));

    VSOut o;
    o.pos = mul(ViewProj, world);
    o.world = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.subject = isSubject;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 n = normalize(i.normalW);
    float3 L = normalize(float3(-0.4, 0.85, 0.5));
    float3 baseCol = lerp(float3(0.55, 0.57, 0.6), float3(1.0, 0.43, 0.38), i.subject);
    float3 col = baseCol * (0.25 + 0.75 * saturate(dot(n, L)));
    float3 c = float3(0.0, HeightAt(Time) + SubjectHalf.y, 0.0);
    float occ = (1.0 - i.subject) * SphereOcclusion(i.world, n, c, OccRadius);
    col *= 1.0 - clamp(Strength * occ, 0.0, 0.9);
    return float4(col, 1.0);
}
