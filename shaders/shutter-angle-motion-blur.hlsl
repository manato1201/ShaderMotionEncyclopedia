// シャッター角とモーションブラー(HLSL / Shader Model 6.0)
// 露光時間=シャッター角/360×フレーム間隔の間に進んだ位置を標本化して
// 重ねる。像は進行方向の後方へ伸びる。
// On = 1 が技法側、0 が比較側(瞬間露光で像が止まる)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float ShutterDeg;  // シャッター角(度) (既定 270)
    float Fps;  // フレームレート (既定 24)
    float Count;  // 既定 60
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float exposure = ShutterDeg / 360.0 / Fps;
  float ghost = floor(u * 6.0);
  float along = frac(u * 6.0);
  float tNow = ph * 4.0;
  float speed = 2.6;
  float carX = -2.0 + frac(tNow * 0.42) * 4.0;
  float back = On > 0.5 ? ghost / 5.0 * exposure * speed * 3.2 : 0.0;
  float2 body = float2(carX - back + (along - 0.5) * 0.95, 0.72 + sin(along * 3.14159265) * 0.30);
  if (along > 0.82) body.y = 0.48;
  float3 center = float3(body.x, body.y, 0.0);
  float shade = 1.0 - ghost / 6.0;
  float pscale = ghost < 0.5 ? 1.25 : 1.05;
  float3 col = lerp(float3(0.85, 0.30, 0.25), float3(0.95, 0.60, 0.40), ghost / 5.0);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
