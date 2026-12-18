// 霧・水の中で光が指数的に弱まる(ベール・ランベルト)(HLSL / Shader Model 6.0)
// 奥へ並ぶ 7 基の灯りの明るさを、on では exp(-σd)(σ=0.34)、off では線形 max(0,1-σd) で決める最小形。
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

  float3 col = lerp(float3(0.05,0.10,0.16), float3(0.35,0.48,0.58), uv.y);
  col = lerp(col, float3(0.10,0.14,0.16), rbox(uv,float2(0.5,0.16),float2(0.5,0.16)));
  float glow = 0.0;
  for (int i=0;i<7;i++) {
    float d = float(i)*1.6;
    float bright = lerp(max(0.0,1.0-0.34*d), exp(-0.34*d), on);
    float2 c = float2(0.10+float(i)*0.13, 0.30+float(i)*0.055);
    float r = 0.055-float(i)*0.005;
    glow = max(glow, disc(uv,c,r)*bright);
    col = lerp(col, float3(0.08,0.08,0.09), rbox(uv,float2(c.x,c.y-0.10),float2(0.012,0.10)));
  }
  float mist = 0.25+0.20*vnoise(float2(uv.x*4.0+sin(phase),uv.y*3.0));
  col = lerp(col, float3(0.65,0.75,0.82), mist*uv.x*0.5);
  col += float3(1.0,0.72,0.35)*glow*1.6;
  fx = on*glow;
    return float4(col, 1.0);
}
