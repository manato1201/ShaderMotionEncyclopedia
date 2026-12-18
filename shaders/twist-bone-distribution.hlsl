// 前腕のねじれ分散（ツイストボーン）(HLSL / Shader Model 6.0)
// 手首の回転最大 150° を、on では前腕全体へ段階的に、off では手首近くへ集中させて潰す最小形。
// GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float _pad0;
};
static const float TAU = 6.28318530718;

float hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float vnoise(float2 p)
{
    float2 i = floor(p); float2 f = frac(p); float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x),
                lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float segd(float2 p, float2 a, float2 b)
{
    float2 pa = p - a; float2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
    return length(pa - ba * h);
}
float disc(float2 p, float2 c, float r) { return smoothstep(r, r * 0.85, length(p - c)); }
float rbox(float2 p, float2 c, float2 s)
{
    float2 d = abs(p - c) - s;
    return smoothstep(0.01, -0.01, max(d.x, d.y));
}

struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };
VSOut VSMain(VSIn In)
{
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(In.pos, 1.0)));
    Out.uv = In.uv;
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    float2 uv = In.uv;
    float t01 = frac(Time / Loop);
    float phase = t01 * TAU;
    float on = On;
    float fx = 0.0;

  float3 col=lerp(float3(0.78,0.82,0.88),float3(0.93,0.94,0.95),uv.y);
  float u=clamp((uv.x-0.16)/0.68,0.0,1.0);
  float twist=sin(phase)*2.62;
  float k=lerp(smoothstep(0.72,0.97,u),pow(u,1.25),on);
  float pinch=lerp(1.0-0.42*exp(-pow(u-0.85,2.0)/0.004)*abs(sin(phase)),1.0,on);
  float halfW=(0.17-0.05*u)*pinch;
  float arm=rbox(uv,float2(0.5,0.52),float2(0.34,halfW));
  float stripe=0.5+0.5*sin((uv.y-0.52)*42.0+twist*k*3.0);
  float3 skin=lerp(float3(0.88,0.68,0.52),float3(0.55,0.32,0.22),stripe*0.65);
  col=lerp(col,skin,arm);
  col=lerp(col,float3(0.30,0.45,0.62),rbox(uv,float2(0.14,0.52),float2(0.07,0.20)));
  col=lerp(col,float3(0.88,0.68,0.52),rbox(uv,float2(0.90,0.52),float2(0.07,0.11)));
  fx=on*arm;
    return float4(col, 1.0);
}
