// エラー時の横揺れ(入力フォーム)(HLSL / Shader Model 6.0)
// 失敗時に振幅が exp(-3.2t) で減衰する約 9Hz の横揺れを与え、off では成功と同じ弾みに替える最小形。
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

  float3 col = lerp(float3(0.82,0.85,0.88), float3(0.94,0.95,0.96), uv.y);
  float local=frac(t01*2.0)*5.0;
  float dt=max(local-2.3,0.0);
  float act=step(2.3,local)*step(local,4.3);
  float shake=act*on*0.045*exp(-dt*3.2)*sin(dt*56.55);
  float pop=act*(1.0-on)*0.05*sin(clamp(dt/0.9,0.0,1.0)*3.14159);
  float2 o=float2(shake,pop);
  col=lerp(col,float3(1.0,1.0,1.0),rbox(uv,float2(0.5,0.55)+o,float2(0.34,0.36)));
  float field=rbox(uv,float2(0.5,0.62)+o,float2(0.26,0.055));
  float3 fieldCol=lerp(float3(0.75,0.78,0.82),float3(0.85,0.25,0.22),act*on);
  fieldCol=lerp(fieldCol,float3(0.20,0.65,0.40),act*(1.0-on));
  col=lerp(col,fieldCol,field);
  col=lerp(col,float3(0.16,0.42,0.85),rbox(uv,float2(0.5,0.36)+o,float2(0.26,0.06)));
  fx=on*act*(0.4+0.6*exp(-dt*3.2));
    return float4(col, 1.0);
}
