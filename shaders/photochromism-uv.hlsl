// 調光レンズ(フォトクロミズム)(HLSL / Shader Model 6.0)
// 紫外線量に対してレンズの暗さが遅れて追従し、透過率 88% から 18% へ変わる考え方の最小形。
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

  float uvLevel=clamp(0.5+0.85*sin(phase),0.0,1.0);
  float dark=clamp(0.5+0.85*sin(phase-0.9),0.0,1.0)*on;
  float3 col=lerp(float3(0.72,0.78,0.86),float3(0.45,0.68,0.92),uvLevel);
  col+=float3(1.0,0.85,0.5)*disc(uv,float2(0.82,0.82),0.07)*uvLevel;
  col=lerp(col,float3(0.88,0.70,0.56),disc(uv,float2(0.5,0.48),0.30));
  float lens=max(disc(uv,float2(0.38,0.55),0.13),disc(uv,float2(0.62,0.55),0.13));
  float3 lensCol=lerp(float3(0.92,0.96,1.0),float3(0.10,0.12,0.16),dark);
  col=lerp(col,lensCol,lens*lerp(0.18,0.82,dark));
  float rim=max(smoothstep(0.018,0.008,abs(length(uv-float2(0.38,0.55))-0.13)),smoothstep(0.018,0.008,abs(length(uv-float2(0.62,0.55))-0.13)));
  col=lerp(col,float3(0.12,0.12,0.12),rim);
  fx=on*dark;
    return float4(col, 1.0);
}
