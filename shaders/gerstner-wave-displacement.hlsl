// ゲルストナー波の海面(HLSL / Shader Model 6.0)
// 波長 4.6/2.5/1.45m の 3 波を重ね、on では波頭側へ寄せて尖らせる海面の断面の最小形。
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

  float3 col=lerp(float3(0.62,0.76,0.88),float3(0.88,0.92,0.95),uv.y);
  float x=uv.x*6.28318;
  float h=0.0;
  h+=0.055*sin(x*1.37-phase*3.0);
  h+=0.035*sin(x*2.51+phase*4.0+1.7);
  h+=0.020*sin(x*4.33-phase*5.0+0.6);
  float crest=0.52+h*(1.0+0.9*on);
  float sea=smoothstep(crest+0.01,crest-0.01,uv.y);
  float depth=clamp((crest-uv.y)*2.2,0.0,1.0);
  float3 seaCol=lerp(float3(0.10,0.45,0.58),float3(0.02,0.20,0.34),depth);
  float foam=smoothstep(0.035,0.0,abs(uv.y-crest))*on;
  seaCol=lerp(seaCol,float3(0.95,0.95,0.95),foam*0.8);
  col=lerp(col,seaCol,sea);
  float buoyY=0.52+0.055*sin(3.14*1.37-phase*3.0)*(1.0+0.9*on);
  col=lerp(col,float3(0.90,0.35,0.20),disc(uv,float2(0.5,buoyY+0.03),0.035));
  fx=on*max(sea*0.6,foam);
    return float4(col, 1.0);
}
