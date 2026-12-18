// 布シミュレーションの硬さ(伸びにくく曲がりやすい)(HLSL / Shader Model 6.0)
// on では伸び約 2% に抑えて折り目 7 本を波打たせ、off では約 38% 伸びて模様も引き伸ばす旗の最小形。デモ側も拘束ソルバではなく頂点変形で見せる。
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

  float3 col=lerp(float3(0.68,0.78,0.90),float3(0.92,0.94,0.95),uv.y);
  float wind=0.5+0.5*sin(phase);
  float stretch=lerp(0.38,0.02,on)*wind;
  float2 p=uv;
  p.y=0.88-(0.88-uv.y)/(1.0+stretch);
  float fold=sin((uv.x*7.0+sin(phase)*0.4)*6.28318)*0.035*(0.4+wind);
  float cloth=rbox(float2(p.x+fold*(0.88-p.y),p.y),float2(0.52,0.55),float2(0.34,0.33));
  float check=fmod(floor(p.x*14.0)+floor(p.y*10.0),2.0);
  float3 clothCol=lerp(float3(0.88,0.42,0.30),float3(0.95,0.90,0.82),check);
  clothCol*=0.75+0.45*fold*8.0;
  col=lerp(col,clothCol,cloth);
  col=lerp(col,float3(0.35,0.28,0.22),rbox(uv,float2(0.16,0.52),float2(0.018,0.44)));
  fx=on*cloth;
    return float4(col, 1.0);
}
