// 岩肌の凹凸(ノイズ変位)(HLSL / Shader Model 6.0)
// 球の輪郭と表面を 4 オクターブ相当のノイズで押し引きし、上向きの面へ苔を付ける最小形。デモ側は頂点変位で岩を作る。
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

  float3 col=lerp(float3(0.72,0.80,0.88),float3(0.92,0.93,0.90),uv.y);
  float2 c=float2(0.5,0.52);
  float2 q=(uv-c)*float2(1.35,1.0);
  float ang=atan2(q.y,q.x);
  float n=vnoise(float2(ang*2.2+7.0,sin(phase)*0.3))*0.6+vnoise(float2(ang*5.5,3.0))*0.4;
  float radius=lerp(0.30,0.24+n*0.13,on);
  float rock=smoothstep(radius,radius-0.015,length(q));
  float shade=0.45+0.55*vnoise(uv*float2(18.0,14.0));
  float3 rockCol=float3(0.42,0.40,0.38)*shade;
  rockCol=lerp(rockCol,float3(0.30,0.52,0.28),smoothstep(0.62,0.78,uv.y)*on*0.7);
  col=lerp(col,rockCol,rock);
  col=lerp(col,float3(0.55,0.58,0.55),rbox(uv,float2(0.5,0.12),float2(0.5,0.12)));
  fx=on*rock;
    return float4(col, 1.0);
}
