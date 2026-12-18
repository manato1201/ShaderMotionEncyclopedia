// 押した瞬間の反応(即時フィードバック)(HLSL / Shader Model 6.0)
// 押下16ms以内の受理反応(沈み・波紋)と、3秒の処理完了通知を分ける。
// off は完了まで何も返らない。
// On = 1 が技法側、0 が比較側(完了まで無反応)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float ProcessSec;  // 処理にかかる秒数 (既定 3)
};
static const float TAU = 6.28318530718;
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
    float ph = frac(Time / Loop);
  float tSec = ph * 6.0;
  float pressT = 0.6;
  float since = tSec - pressT;
  float ack = On > 0.5 ? exp(-max(since, 0.0) * 6.0) * (since >= 0.0 ? 1.0 : 0.0) : 0.0;
  float processing = since > 0.0 && since < ProcessSec ? 1.0 : 0.0;
  float progress = clamp(since / ProcessSec, 0.0, 1.0);
  float done = since >= ProcessSec ? 1.0 : 0.0;
  float3 col = float3(0.12, 0.13, 0.18);
  float phone = (1.0 - smoothstep(-0.012, 0.012, max(abs(uv.x - 0.5) - 0.26, abs(uv.y - 0.5) - 0.42)));
  col = lerp(col, float3(0.94, 0.95, 0.97), phone);
  float sink = ack * 0.012;
  float2 btnC = float2(0.5, 0.34 - sink);
  float btn = (1.0 - smoothstep(-0.010, 0.010, max(abs(uv.x - btnC.x) - 0.17, abs(uv.y - btnC.y) - 0.055)));
  float3 btnCol = lerp(float3(0.16, 0.45, 0.85), float3(0.20, 0.70, 0.40), done);
  btnCol *= 1.0 - ack * 0.25;
  col = lerp(col, btnCol, btn * phone);
  float rippleR = max(since, 0.0) * 0.55;
  float ripple = exp(-pow((length(float2((uv.x - 0.5) * 1.5, uv.y - 0.34)) - rippleR) * 28.0, 2.0)) * ack;
  col += float3(0.4, 0.7, 1.0) * ripple * phone;
  float barBg = (1.0 - smoothstep(-0.006, 0.006, max(abs(uv.x - 0.5) - 0.17, abs(uv.y - 0.52) - 0.016)));
  col = lerp(col, float3(0.82, 0.84, 0.88), barBg * phone);
  float barFill = barBg * (1.0 - smoothstep(-0.01, 0.0, uv.x - (0.33 + progress * 0.34)));
  col = lerp(col, float3(0.16, 0.45, 0.85), barFill * phone * max(processing, done) * (On > 0.5 ? 1.0 : done));
  float check = 0.0;
  float2 cp = float2((uv.x - 0.5) * 1.5, uv.y - 0.68);
  check = (1.0 - smoothstep(0.006, 0.016, abs(length(cp) - 0.07))) * done;
  col = lerp(col, float3(0.20, 0.70, 0.40), check * phone);
  float value = ack + progress * 0.5;
    return float4(col, 1.0);
}
