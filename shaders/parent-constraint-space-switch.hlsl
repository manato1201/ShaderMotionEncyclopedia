// 持ち物の追従先切替(手から机へ)(HLSL / Shader Model 6.0)
// 親子拘束の切替:切替時点のワールド位置から新しい親へのオフセットを
// 求め直すので跳ばない。off は固定オフセットのまま親を替えて跳ぶ。
// On = 1 が技法側、0 が比較側(切替の瞬間にカップが跳ぶ)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float SwitchCount;  // 1ループの切替回数 (既定 4)
    float Count;  // 既定 48
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float tt = frac(u * 0.92 + ph);
  float3 cup = float3(0.0, 0.0, 0.0);
  for (int passI = 0; passI < 2; passI++) {
    float tUse = passI == 0 ? tt : ph;
    float cyc = frac(tUse * 2.0);
    float handX = lerp(-1.55, 1.55, smoothstep(0.08, 0.42, cyc) - smoothstep(0.58, 0.92, cyc));
    float3 hand = float3(handX, 1.25 + sin(cyc * TAU * 2.0) * 0.08, 0.0);
    float3 deskL = float3(-1.55, 0.78, 0.0);
    float3 deskR = float3(1.55, 0.78, 0.0);
    float holding = (cyc > 0.08 && cyc < 0.42) || (cyc > 0.58 && cyc < 0.92) ? 1.0 : 0.0;
    float3 desk = cyc < 0.5 ? deskR : deskL;
    float3 parentPos = holding > 0.5 ? hand : desk;
    float3 fixedOff = float3(0.0, 0.22, 0.0);
    float3 cupOff = parentPos + fixedOff;
    float3 cupOn = cupOff;
    if (holding < 0.5) cupOn = desk + float3(0.0, 0.14, 0.0);
    if (holding > 0.5) cupOn = hand + float3(0.0, -0.10, 0.0);
    float blend = smoothstep(0.0, 0.05, min(abs(cyc - 0.08), min(abs(cyc - 0.42), min(abs(cyc - 0.58), abs(cyc - 0.92)))));
    cupOn = lerp(cupOff, cupOn, blend);
    float3 cupPos = lerp(cupOff, cupOn, On);
    if (passI == 0) cup = cupPos;
    if (passI == 1 && u > 0.96) cup = cupPos + float3(0.0, 0.55, 0.0);
  }
  float3 center = cup;
  float shade = u;
  float pscale = u > 0.96 ? 1.6 : 0.75;
  float3 col = u > 0.96 ? float3(0.95, 0.60, 0.20) : lerp(float3(0.25, 0.55, 0.85), float3(0.85, 0.40, 0.35), u);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
