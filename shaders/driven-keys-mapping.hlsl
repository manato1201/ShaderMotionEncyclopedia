// 連動リグ(ドリブンキー)(HLSL / Shader Model 6.0)
// ドライバ1つの値に対応カーブ(区分線形)で各関節の角度を決める。
// 関節ごとに比率が違い、握る量で全指が連動する。
// On = 1 が技法側、0 が比較側(関節を一つずつ手で動かす)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Driver;  // ドライバの倍率 (既定 1)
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
  float driver = (0.5 + 0.5 * sin(ph * TAU - 1.5707963)) * Driver;
  float finger = floor(u * 5.0);
  float along = frac(u * 5.0);
  float ratio = finger < 0.5 ? 0.55 : (finger < 1.5 ? 1.0 : (finger < 2.5 ? 0.92 : (finger < 3.5 ? 0.82 : 0.68)));
  float isActive = On > 0.5 ? 1.0 : (finger > 0.5 && finger < 1.5 ? 1.0 : 0.0);
  float d = driver * isActive;
  float curve = d < 0.5 ? d * 1.5 : 0.75 + (d - 0.5) * 0.5;
  float baseX = -0.72 + finger * 0.36;
  float baseY = 0.55 + (finger == 2.0 ? 0.14 : (finger == 0.0 ? -0.28 : 0.0));
  float2 pos = float2(baseX, baseY);
  float ang = 1.5707963;
  float segLen = 0.34;
  float remain = along * 3.0;
  for (int j = 0; j < 3; j++) {
    float jointRatio = j == 0 ? 1.08 : (j == 1 ? 1.36 : 0.84);
    float take = clamp(remain, 0.0, 1.0);
    ang -= curve * ratio * jointRatio * take * 0.62;
    pos += float2(cos(ang), sin(ang)) * segLen * take;
    remain -= 1.0;
    segLen *= 0.82;
  }
  float3 center = float3(pos.x, pos.y, finger * 0.03);
  float shade = along;
  float pscale = 1.05;
  float3 col = lerp(float3(0.88, 0.66, 0.50), float3(0.96, 0.78, 0.62), along);
  if (u > 0.97) { center = float3(1.35, 0.45 + driver * 1.1, 0.0); col = float3(0.95, 0.65, 0.25); pscale = 1.5; }
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
