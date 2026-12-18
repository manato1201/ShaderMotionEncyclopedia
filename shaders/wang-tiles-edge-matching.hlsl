// 辺の色がつながるタイル模様（ワンタイル）(HLSL / Shader Model 6.0)
// タイル 8×6 の辺の色を共有辺のハッシュで決め、隣と一致させて道と川をつなぐ最小形。off はタイルごとに決めて途切れさせる。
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

  float2 g=float2(8.0,6.0);
  float2 id=floor(uv*g);
  float2 f=frac(uv*g);
  float eL=on>0.5?floor(hash21(float2(id.x,id.y*3.0+1.0))*3.0):floor(hash21(float2(id.x*7.0,id.y))*3.0);
  float eR=on>0.5?floor(hash21(float2(id.x+1.0,id.y*3.0+1.0))*3.0):floor(hash21(float2(id.x*7.0+3.0,id.y))*3.0);
  float eB=on>0.5?floor(hash21(float2(id.x*3.0+2.0,id.y))*3.0):floor(hash21(float2(id.x,id.y*7.0))*3.0);
  float eT=on>0.5?floor(hash21(float2(id.x*3.0+2.0,id.y+1.0))*3.0):floor(hash21(float2(id.x,id.y*7.0+3.0))*3.0);
  float3 col=float3(0.49,0.61,0.39);
  float road=0.0; float river=0.0;
  float2 c=float2(0.5,0.5);
  if (eL>0.5) { float m=smoothstep(0.10,0.06,segd(f,c,float2(0.0,0.5))); if (eL>1.5) { river=max(river,m); } else { road=max(road,m); } }
  if (eR>0.5) { float m=smoothstep(0.10,0.06,segd(f,c,float2(1.0,0.5))); if (eR>1.5) { river=max(river,m); } else { road=max(road,m); } }
  if (eB>0.5) { float m=smoothstep(0.10,0.06,segd(f,c,float2(0.5,0.0))); if (eB>1.5) { river=max(river,m); } else { road=max(road,m); } }
  if (eT>0.5) { float m=smoothstep(0.10,0.06,segd(f,c,float2(0.5,1.0))); if (eT>1.5) { river=max(river,m); } else { road=max(road,m); } }
  float sway=0.02*sin(phase+id.x);
  col=lerp(col,float3(0.69,0.54,0.33),road);
  col=lerp(col,float3(0.29,0.53,0.66),river);
  col*=0.92+0.08*sway*10.0;
  fx=on*max(road,river);
    return float4(col, 1.0);
}
