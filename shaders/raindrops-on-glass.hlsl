// ガラスを伝う雨滴(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算(霧だけ除く)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerFrame : register(b0)
{
    float4x4 ViewProj;
    float4x4 World;
    float    Time;
    float    LoopSec;
    float    On;       // 1 = 効果あり / 0 = なし
    float    Amount;   // 雨滴の量
    float3   ColorA;
    float    _pad0;
    float3   ColorB;
    float    _pad1;
    float3   LightDir;
    float    _pad2;
    float3   CameraPos;
    float    _pad3;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float2 uv      : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 local   : TEXCOORD2;
    float3 posW    : TEXCOORD3;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 pos = v.pos;
    float3 nrm = v.normal;
    // 形はそのまま、見え方はピクセルで作る
    float4 world = mul(World, float4(pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.uv = v.uv;
    o.normalW = normalize(mul((float3x3)World, nrm));
    o.local = v.pos;
    o.posW = world.xyz;
    return o;
}

float Hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float VNoise(float2 p)
{
    float2 i = floor(p), f = frac(p);
    f = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1, 0)), f.x),
                lerp(Hash21(i + float2(0, 1)), Hash21(i + float2(1, 1)), f.x), f.y);
}
float Fbm(float2 p)
{
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 5; i++) { s += a * VNoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
    return s;
}

float3 CityBg(float2 p)
{
    float3 col = lerp(float3(0.03, 0.05, 0.10), float3(0.10, 0.13, 0.22), p.y);
    col += float3(0.05, 0.04, 0.02) * pow(1.0 - p.y, 2.0);
    float2 g = p * float2(18.0, 10.0);
    float2 id = floor(g);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        float2 c = id + float2(float(i), float(j));
        float h = Hash21(c);
        if (h < 0.45) continue;
        float2 center = (c + 0.5 + (float2(Hash21(c + 7.1), Hash21(c + 3.7)) - 0.5) * 0.7) / float2(18.0, 10.0);
        float d = length((p - center) * float2(1.6, 1.0));
        float3 warm = lerp(float3(1.0, 0.62, 0.28), float3(0.35, 0.85, 0.95), step(0.8, Hash21(c + 1.3)));
        col += warm * exp(-d * d * 900.0) * (0.5 + h);
        col += warm * exp(-d * d * 150.0) * 0.12;
    }
    float sil = smoothstep(0.30 + 0.10 * VNoise(float2(p.x * 6.0, 0.0)), 0.28, p.y);
    col = lerp(col, float3(0.015, 0.02, 0.035), sil * 0.85);
    return col;
}

// 滴 1 個: 球の一部をレンズと見て、背景を上下左右逆に縮めて映す。縁は暗く、下側に光がたまる
float3 drop(float3 col, float2 p, float2 c, float r) {
  float2 q = (p - c) * float2(1.6, 1.0) / r;
  q.y *= q.y > 0.0 ? 1.12 : 0.9;
  float d = length(q);
  // 下に落ちる影
  col *= 1.0 - 0.28 * smoothstep(1.45, 1.0, length(q + float2(0.0, 0.32))) * step(1.0, d);
  if (d >= 1.0) return col;
  float z = sqrt(1.0 - d * d);
  float3 inside = CityBg(c - q * float2(1.0 / 1.6, 1.0) * r * (2.2 + 4.0 * d)) * 1.5 + 0.03;
  inside *= 1.0 - smoothstep(0.55, 1.0, d) * (0.45 + 0.35 * q.y);
  inside += float3(0.75, 0.85, 1.0) * smoothstep(0.35, 0.95, d) * max(-q.y, 0.0) * 0.3;
  float spark = length(q - float2(-0.35, 0.42));
  inside += float3(1.0, 1.0, 1.0) * smoothstep(0.24, 0.06, spark) * 0.85 + float3(0.6, 0.7, 0.85) * pow(1.0 - z, 3.0) * 0.15;
  return lerp(col, inside, smoothstep(1.0, 0.9, d));
}

float4 PSMain(VSOut i) : SV_Target
{
    float t = Time;
    float on = On;
    float2 uv = i.uv;
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float4 result = float4(0.0, 0.0, 0.0, 1.0);
    float2 p = uv;
    float3 col = CityBg(p);
    if (on > 0.5) {
    // 静止した小滴: 大きさの違う 2 層
    for (int layer = 0; layer < 2; layer++) {
      float2 cells = layer == 0 ? float2(44.0, 27.0) : float2(19.0, 12.0);
      float2 id1 = floor(p * cells) + float(layer) * 31.0;
      float2 base = floor(p * cells);
      float2 c1 = (base + 0.3 + 0.4 * float2(Hash21(id1), Hash21(id1 + 5.2))) / cells;
      float r1 = (layer == 0 ? 0.007 : 0.012) * (0.6 + 0.8 * Hash21(id1 + 9.4));
      if (Hash21(id1 + 2.8) < (layer == 0 ? 0.34 : 0.3) * Amount) col = drop(col, p, c1, r1);
    }
    // 伝う滴: 列ごとに時刻をずらして下へ。通った跡は曇りが拭われる
    float2 g2 = float2(p.x * 14.0, p.y * 8.0);
    float2 id2 = floor(g2);
    float h2 = Hash21(id2 + 13.7);
    float cyc = frac(h2 + t / LoopSec * (1.0 + floor(h2 * 2.0)));
    float dropY = 1.05 - cyc * 1.25;
    float dropX = (id2.x + 0.3 + 0.4 * Hash21(id2 + 4.1)) / 14.0
                + 0.006 * sin((p.y * 40.0) + h2 * 40.0);
    float r2 = (0.018 + 0.012 * Hash21(id2 + 6.6)) * min(Amount, 1.4);
    if (Hash21(id2 + 8.9) < 0.55 * Amount) {
      float trail = smoothstep(r2 * 0.55, r2 * 0.15, abs(p.x - dropX) * 1.6)
                  * smoothstep(dropY + 0.34, dropY + 0.02, p.y) * step(dropY, p.y);
      col = lerp(col, CityBg(p + float2(0.0, -0.04)) * 1.3, trail * 0.7);
      // 跡に残る粒
      float beadY = (floor(p.y * 30.0) + 0.5) / 30.0;
      if (beadY > dropY + 0.04 && beadY < dropY + 0.28)
        col = drop(col, p, float2(dropX + 0.004 * sin(beadY * 90.0), beadY), r2 * 0.32);
      col = drop(col, p, float2(dropX, dropY), r2);
    }
  }
    result = float4(col, 1.0);
    return result;
}
