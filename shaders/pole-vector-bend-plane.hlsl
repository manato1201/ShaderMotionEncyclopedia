// IKのポールベクター(肘の向き)(HLSL / Shader Model 6.0)
// 肩・手・ポールの平面の中で肘位置を解く。肘はポールの側へ曲がる。
// off はポールなしで肘が真下へ落ちる。
// On = 1 が技法側、0 が比較側(肘は下へ落ちるだけ)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Upper;  // 上腕の長さ(m) (既定 0.62)
    float Fore;  // 前腕の長さ(m) (既定 0.58)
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
  float3 shoulder = float3(-0.85, 1.55, 0.0);
  float3 hand = float3(0.55 + sin(ph * TAU) * 0.18, 1.05 + cos(ph * TAU) * 0.15, 0.0);
  float3 pole = float3(-0.15 + cos(ph * TAU) * 0.85, 0.55 + sin(ph * TAU) * 0.75, 0.55);
  float3 toHand = hand - shoulder;
  float d = clamp(length(toHand), 0.2, Upper + Fore - 0.001);
  float3 dir = toHand / max(length(toHand), 0.00001);
  float a = (Upper * Upper - Fore * Fore + d * d) / (2.0 * d);
  float h = sqrt(max(Upper * Upper - a * a, 0.0));
  float3 mid = shoulder + dir * a;
  float3 poleDir = pole - mid;
  poleDir = poleDir - dir * dot(poleDir, dir);
  float3 bendDir = normalize(poleDir + float3(0.0001, 0.0001, 0.0001));
  if (On < 0.5) bendDir = normalize(float3(0.0, -1.0, 0.0) - dir * dot(float3(0.0, -1.0, 0.0), dir));
  float3 elbow = mid + bendDir * h;
  float3 pos = float3(0.0, 0.0, 0.0);
  float isPole = 0.0;
  if (u > 0.94) { pos = pole; isPole = 1.0; }
  else if (u < 0.47) pos = lerp(shoulder, elbow, u / 0.47);
  else pos = lerp(elbow, hand, (u - 0.47) / 0.47);
  float3 center = pos;
  float shade = u;
  float pscale = isPole > 0.5 ? 1.7 : 1.0;
  float3 col = isPole > 0.5 ? float3(0.95, 0.65, 0.25) : lerp(float3(0.25, 0.45, 0.75), float3(0.88, 0.66, 0.50), u);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}
