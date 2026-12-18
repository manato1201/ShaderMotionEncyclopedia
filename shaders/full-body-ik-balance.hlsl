// 全身IK(重心を保って届く)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 棚の玉へ、腰の移動・体幹の傾き・反対の腕の釣り合いと2ボーンIKの肘位置で届かせる。
// On = 0 が比較の off。時間は位相 ph = frac(Time / Loop) で進む。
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
float hash21(float2 p) { p = frac(p * float2(123.34, 345.45)); p += dot(p, p + 34.345); return frac(p.x * p.y); }
float noise2(float2 p) { float2 i = floor(p); float2 f = frac(p); float2 u = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x), lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y); }
float fbm2(float2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + float2(17.3, 9.1); a *= 0.5; } return v; }
float voroEdge(float2 p) { float2 ip = floor(p); float2 fp = frac(p); float f1 = 8.0; float f2 = 8.0;
  for (int j = -1; j <= 1; j++) { for (int i = -1; i <= 1; i++) { float2 g = float2(float(i), float(j));
    float2 o = float2(hash21(ip + g), hash21(ip + g + float2(19.19, 7.7))); float2 r = g + o - fp; float d = dot(r, r);
    if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; } } }
  return sqrt(f2) - sqrt(f1); }
float sdSeg(float2 p, float2 a, float2 b) { float2 pa = p - a; float2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0); return length(pa - ba * h); }
float sdBox2(float2 p, float2 b) { float2 d = abs(p) - b; return length(max(d, float2(0.0, 0.0))) + min(max(d.x, d.y), 0.0); }

float3 shade(float2 uv, float ph, float on) {
  float2 p = (uv - float2(0.38, 0.16)) * float2(1.6, 1.0);
  float3 bg = lerp(float3(0.18, 0.20, 0.26), float3(0.34, 0.38, 0.46), uv.y);
  float reach = 0.5 - 0.5 * cos(ph * TAU);
  float2 ball = float2(0.62, 0.78);
  float shelf = sdBox2(p - float2(0.62, 0.66), float2(0.34, 0.025));
  float3 col = lerp(bg, float3(0.45, 0.34, 0.24), smoothstep(0.006, -0.006, shelf));
  float2 hip = float2(lerp(0.0, 0.20, on) * reach, 0.46 - lerp(0.0, 0.07, on) * reach);
  float2 shoulder = hip + float2(lerp(0.02, 0.20, on) * reach, 0.40);
  float2 handOn = lerp(shoulder + float2(0.34, 0.10), ball, reach);
  float2 handOff = shoulder + float2(0.42, 0.16) * reach + float2(0.05, -0.05);
  float2 hand = lerp(handOff, handOn, on);
  float l1 = 0.34; float l2 = 0.32;
  float2 toHand = hand - shoulder;
  float dist = clamp(length(toHand), 0.05, l1 + l2 - 0.01);
  float cosA = clamp((l1 * l1 + dist * dist - l2 * l2) / (2.0 * l1 * dist), -1.0, 1.0);
  float baseAng = atan2(toHand.y, toHand.x);
  float elbowAng = baseAng - acos(cosA);
  float2 elbow = shoulder + float2(cos(elbowAng), sin(elbowAng)) * l1;
  float arm = min(sdSeg(p, shoulder, elbow), sdSeg(p, elbow, hand)) - 0.045;
  float2 otherHand = shoulder + float2(lerp(-0.10, -0.38, on) * reach, -0.28);
  float otherArm = sdSeg(p, shoulder, otherHand) - 0.045;
  float legs = min(sdSeg(p, hip, float2(-0.14, 0.0)), sdSeg(p, hip, float2(0.18, 0.0))) - 0.055;
  float torso = sdSeg(p, hip, shoulder) - 0.105;
  col = lerp(col, float3(0.22, 0.26, 0.38), smoothstep(0.008, -0.008, legs));
  col = lerp(col, float3(0.85, 0.55, 0.30), smoothstep(0.008, -0.008, min(torso, min(arm, otherArm))));
  col = lerp(col, float3(0.98, 0.82, 0.25), smoothstep(0.008, -0.008, length(p - ball) - 0.075));
  return col;
}
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };
VSOut VSMain(VSIn v)
{
    VSOut o;
    o.pos = mul(ViewProj, mul(World, float4(v.pos, 1.0)));
    o.uv = v.uv;
    return o;
}
float4 PSMain(VSOut v) : SV_Target
{
    float ph = frac(Time / Loop);
    return float4(shade(v.uv, ph, On), 1.0);
}
