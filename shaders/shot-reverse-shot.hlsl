// 切り返しで会話を組み立てる(HLSL / Shader Model 6.0)
// 1.5 秒ごとに話す側へ寄る切り返しを 4 ショットで回し、off は引きの固定画にする最小形。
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

  float3 col=lerp(float3(0.36,0.30,0.28),float3(0.62,0.54,0.46),uv.y);
  float shot=floor(t01*4.0);
  float leftClose=fmod(shot,2.0)<0.5?1.0:0.0;
  float scaleL=lerp(1.0,lerp(0.85,1.45,leftClose),on);
  float scaleR=lerp(1.0,lerp(1.45,0.85,leftClose),on);
  float2 cL=float2(lerp(0.30,0.42,leftClose*on),0.52);
  float2 cR=float2(lerp(0.70,0.58,(1.0-leftClose)*on),0.52);
  float figL=max(disc(uv,cL+float2(0.0,0.16*scaleL),0.10*scaleL),rbox(uv,cL-float2(0.0,0.10*scaleL),float2(0.16*scaleL,0.20*scaleL)));
  float figR=max(disc(uv,cR+float2(0.0,0.16*scaleR),0.10*scaleR),rbox(uv,cR-float2(0.0,0.10*scaleR),float2(0.16*scaleR,0.20*scaleR)));
  col=lerp(col,float3(0.25,0.42,0.68),figL);
  col=lerp(col,float3(0.78,0.38,0.30),figR);
  fx=on*max(figL,figR);
    return float4(col, 1.0);
}
