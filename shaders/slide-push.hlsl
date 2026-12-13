// 押し出しの場面転換(HLSL / Shader Model 6.0)
// 箱の列を横へ流し、場面の幅で折り返す。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer SlidePush : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;    // 秒
    float    Loop;    // ループの長さ(秒)
    float    Width;   // 場面の幅(= 移動量)
    float    _pad;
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
    float  scene   : TEXCOORD1;
};

float Progress(float t)
{
    float x = fmod(t, Loop);
    float go = smoothstep(1.8, 3.0, x);
    float back = smoothstep(4.8, 6.0, x);
    return x < 3.0 ? go : 1.0 - back;
}

VSOut VSMain(VSIn input)
{
    float u = Progress(Time);
    float4 world = mul(World, float4(input.pos, 1.0));
    // 箱の中心ごと折り返す(頂点ごとだと境目をまたぐ箱が横に伸びる)
    float centerX = mul(World, float4(0, 0, 0, 1)).x;
    float wrapped = fmod(centerX - Width * u + Width * 0.5, Width) - Width * 0.5;
    if (wrapped < -Width * 0.5) wrapped += Width;
    world.x += wrapped - centerX;

    VSOut output;
    output.pos = mul(ViewProj, world);
    output.normalW = normalize(mul((float3x3)World, input.normal));
    output.scene = step(Width * 0.5 - Width * u, wrapped);
    return output;
}

float4 PSMain(VSOut input) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = max(dot(normalize(input.normalW), L), 0.0);
    float3 base = lerp(float3(1.0, 0.69, 0.34), float3(0.25, 0.85, 0.78), input.scene);
    return float4(base * (0.25 + 0.75 * ndl), 1.0);
}
