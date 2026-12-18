// 割り込み可能で可逆な遷移(ドロワー)(HLSL / Shader Model 6.0)
// ドロワーの進み具合を現在値として持ち、on では途中で反転し、off では終わるまで受け付けない最小形。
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

  float3 col=lerp(float3(0.88,0.90,0.93),float3(0.96,0.96,0.96),uv.y);
  col=lerp(col,float3(0.16,0.17,0.20),rbox(uv,float2(0.5,0.5),float2(0.30,0.44)));
  col=lerp(col,float3(0.95,0.95,0.95),rbox(uv,float2(0.5,0.5),float2(0.27,0.41)));
  float tri=abs(frac(t01*2.0)*2.0-1.0);
  float progOn=1.0-tri;
  float progOff=step(0.5,frac(t01*2.0));
  float prog=lerp(progOff,progOn,on);
  float dx=lerp(0.18,0.40,prog);
  col=lerp(col,float3(0.20,0.42,0.78),rbox(uv,float2(dx,0.5),float2(0.17,0.41)));
  for (int i=0;i<4;i++) {
    col=lerp(col,float3(0.92,0.92,0.92),rbox(uv,float2(dx,0.72-float(i)*0.15),float2(0.12,0.035)));
  }
  fx=on*(0.3+0.7*prog);
    return float4(col, 1.0);
}
