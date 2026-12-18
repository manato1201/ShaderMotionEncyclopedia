// 車輪の逆回転(時間的エイリアシング)(HLSL / Shader Model 6.0)
// 回転角を24fpsのフレーム時刻で標本化する。スポーク間隔に近い進みでは
// 見かけの回転が止まる・逆転する。off は連続時間の角度。
// On = 1 が技法側、0 が比較側(実際の回転方向そのまま)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Fps;  // 標本化フレームレート (既定 24)
    float Spokes;  // スポーク本数 (既定 8)
    float Count;  // 既定 64
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float tSec = ph * 10.0;
  float speed = 0.4 + tSec * 0.85;
  float angleCont = 0.4 * tSec + 0.425 * tSec * tSec;
  float frame = floor(tSec * Fps);
  float tFrame = frame / Fps;
  float angleSampled = 0.4 * tFrame + 0.425 * tFrame * tFrame;
  float wheelAng = On > 0.5 ? angleSampled : angleCont;
  float spoke = floor(u * Spokes);
  float along = frac(u * Spokes);
  float ang = wheelAng + spoke / Spokes * TAU;
  float radius = lerp(0.12, 1.05, along);
  float3 center = float3(cos(ang) * radius, 1.15 + sin(ang) * radius, 0.0);
  if (u > 0.97) center = float3(0.0, 1.15, 0.0);
  float shade = along;
  float pscale = u > 0.97 ? 1.8 : 0.95;
  float3 col = spoke < 0.5 ? float3(0.92, 0.45, 0.20) : float3(0.45, 0.36, 0.28);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
