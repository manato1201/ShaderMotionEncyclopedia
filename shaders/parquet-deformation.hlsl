// 少しずつ姿を変えるタイル床(パーケット変形)(HLSL / Shader Model 6.0)
// 15×9 のタイルを、波の位置に対する進み具合で市松ごとに逆向きへ回し色を移す最小形。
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

  float2 g=float2(15.0,9.0);
  float2 id=floor(uv*g);
  float2 f=frac(uv*g)-0.5;
  float wave=lerp(-0.2,1.2,0.5-0.5*cos(phase));
  float k=clamp((wave-id.x/15.0)*3.0+0.5,0.0,1.0)*on;
  float dir=fmod(id.x+id.y,2.0)<0.5?1.0:-1.0;
  float ang=k*0.785*dir;
  float2 q=float2(f.x*cos(ang)-f.y*sin(ang),f.x*sin(ang)+f.y*cos(ang));
  float tile=smoothstep(0.50,0.46,max(abs(q.x),abs(q.y)));
  float3 a=float3(0.91,0.87,0.79);
  float3 b=float3(0.36,0.48,0.58);
  float3 tileCol=lerp(a,b,fmod(id.x+id.y,2.0));
  tileCol=lerp(tileCol,float3(0.85,0.45,0.30),k*0.45);
  float3 col=lerp(float3(0.16,0.17,0.20),tileCol,tile);
  fx=on*k;
    return float4(col, 1.0);
}
