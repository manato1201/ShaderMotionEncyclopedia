// ローリングシャッターの傾き(HLSL / Shader Model 6.0)
// 読み出し 33ms の間にパンで動く分だけ、行ごとに横へずらして柱を傾ける最小形。ずれは見やすさのため誇張している。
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

  float vel=cos(phase*2.0);
  float skew=on*vel*0.16;
  float2 p=float2(uv.x+skew*(uv.y-0.5),uv.y);
  float3 col=lerp(float3(0.62,0.74,0.88),float3(0.90,0.92,0.94),p.y);
  for (int i=0;i<6;i++) {
    float x=0.10+float(i)*0.16;
    col=lerp(col,float3(0.72,0.62,0.55),rbox(p,float2(x,0.58),float2(0.045,0.34)));
    col=lerp(col,float3(0.25,0.32,0.42),rbox(p,float2(x,0.70),float2(0.028,0.16)));
  }
  col=lerp(col,float3(0.78,0.80,0.84),rbox(p,float2(0.5,0.28),float2(0.42,0.10)));
  col=lerp(col,float3(0.20,0.42,0.68),rbox(p,float2(0.5,0.30),float2(0.42,0.035)));
  col=lerp(col,float3(0.40,0.41,0.43),rbox(uv,float2(0.5,0.10),float2(0.5,0.10)));
  fx=on*abs(vel);
    return float4(col, 1.0);
}
