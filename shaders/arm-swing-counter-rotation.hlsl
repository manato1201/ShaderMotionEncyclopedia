// 歩行の腕振りと体幹の反回旋(HLSL / Shader Model 6.0)
// 歩行位相で脚を振り、on では腕を反対側の脚に同期させる側面図の最小形。8 歩行周期でループする。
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

  float3 col = lerp(float3(0.16,0.18,0.22), float3(0.45,0.55,0.68), uv.y);
  float belt = step(0.5, frac(uv.x*10.0+phase*1.273));
  col = lerp(col, float3(0.10,0.10,0.12), rbox(uv,float2(0.5,0.10),float2(0.5,0.10))*(0.6+0.4*belt));
  float a = phase*8.0;
  float sL = sin(a); float sR = sin(a+3.14159);
  float2 hip = float2(0.5,0.48); float2 sho = float2(0.5+0.03*sin(a),0.74);
  float body = smoothstep(0.035,0.025,segd(uv,hip,sho));
  float head = disc(uv,float2(0.53,0.84),0.055);
  float legL = smoothstep(0.030,0.020,segd(uv,hip,float2(0.5+sL*0.20,0.16)));
  float legR = smoothstep(0.030,0.020,segd(uv,hip,float2(0.5+sR*0.20,0.16)));
  float armSwingL = lerp(sL,sR,on); float armSwingR = lerp(sR,sL,on);
  float armL = smoothstep(0.026,0.018,segd(uv,sho,float2(0.5+armSwingL*0.17,0.44)));
  float armR = smoothstep(0.026,0.018,segd(uv,sho,float2(0.5+armSwingR*0.17,0.44)));
  col = lerp(col, float3(0.20,0.32,0.55), max(legL,legR));
  col = lerp(col, float3(0.85,0.45,0.30), max(armL,armR));
  col = lerp(col, float3(0.92,0.88,0.80), max(body,head));
  fx = on*(0.5+0.5*abs(sL));
    return float4(col, 1.0);
}
