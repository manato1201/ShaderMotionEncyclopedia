// フィルム調トーンマッピング(Hable)(HLSL / Shader Model 6.0)
// Hable 曲線(A=0.15,B=0.50,C=0.10,D=0.20,E=0.02,F=0.30)を夕景の HDR 値へ適用し、off の単純な切り取りと比べる最小形。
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

  float exposure=lerp(0.7,1.6,0.5-0.5*cos(phase));
  float3 hdr=lerp(float3(0.02,0.03,0.10),float3(0.45,0.22,0.08),pow(uv.y,1.5));
  float sunD=length((uv-float2(0.62,0.58))*float2(1.6,1.0));
  hdr+=float3(16.0,9.0,3.5)*exp(-sunD*sunD*160.0);
  hdr+=float3(1.2,0.55,0.18)*exp(-sunD*5.0);
  float ridge=0.34+0.05*sin(uv.x*17.0)+0.03*sin(uv.x*41.0);
  hdr=lerp(hdr,float3(0.015,0.02,0.035),smoothstep(ridge+0.01,ridge-0.01,uv.y));
  float3 x=hdr*exposure*2.0;
  float3 mapped=((x*(0.15*x+0.05)+0.004)/(x*(0.15*x+0.50)+0.06))-0.0333;
  mapped=mapped/0.933;
  float3 col=lerp(clamp(x,float3(0.0,0.0,0.0),float3(1.0,1.0,1.0)),clamp(mapped,float3(0.0,0.0,0.0),float3(1.0,1.0,1.0)),on);
  col=pow(col,float3(0.4545,0.4545,0.4545));
  fx=on*clamp(exposure-0.6,0.1,1.0);
    return float4(col, 1.0);
}
