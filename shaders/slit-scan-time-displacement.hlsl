// 行ごとに過去を映すスリットスキャン(HLSL / Shader Model 6.0)
// 水平8帯ごとに最大 2.2 秒過去の時刻で車を描き、帯の境界で車体が段差になってずれる最小形。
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

  float band=floor(uv.y*8.0)/8.0;
  float delay=on*2.2*(1.0-band);
  float tt=t01*10.0-delay;
  float3 col=lerp(float3(0.55,0.70,0.88),float3(0.88,0.82,0.68),uv.y);
  col=lerp(col,float3(0.16,0.16,0.18),rbox(uv,float2(0.5,0.20),float2(0.5,0.20)));
  float lane=step(abs(uv.y-0.20),0.012)*step(0.5,frac(uv.x*9.0-tt*0.9));
  col=lerp(col,float3(0.95,0.90,0.75),lane);
  float cx=0.5+sin(tt/10.0*12.56636)*0.32;
  float body=rbox(uv,float2(cx,0.34),float2(0.17,0.055));
  float cabin=rbox(uv,float2(cx-0.02,0.43),float2(0.10,0.045));
  col=lerp(col,float3(0.85,0.22,0.18),max(body,cabin));
  col=lerp(col,float3(0.65,0.85,0.95),rbox(uv,float2(cx-0.02,0.44),float2(0.08,0.03)));
  float wheel=max(disc(uv,float2(cx-0.11,0.28),0.04),disc(uv,float2(cx+0.11,0.28),0.04));
  col=lerp(col,float3(0.08,0.08,0.08),wheel);
  fx=on*max(body,wheel);
    return float4(col, 1.0);
}
