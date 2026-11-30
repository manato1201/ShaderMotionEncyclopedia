// 暗転から明かりがつく(HLSL / Shader Model 6.0)
// 環境光・キーライト・逆光の 3 つの項を、それぞれ別の時刻の smoothstep で 0 → 1 に上げて足す。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LightReveal : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;          // 秒
    float2   AmbientCue;    // 環境光が上がり始める・上がりきる時刻
    float2   KeyCue;
    float2   RimCue;
    float2   OutCue;        // 暗転に戻る時刻
    float3   KeyDir;
    float    _pad0;
    float3   RimDir;
    float    _pad1;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 world   : TEXCOORD0;
    float3 normalW : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.world = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 n = normalize(i.normalW);
    float3 v = normalize(CameraPos - i.world);
    float fade = 1.0 - smoothstep(OutCue.x, OutCue.y, Time);
    float a = smoothstep(AmbientCue.x, AmbientCue.y, Time) * fade;
    float k = smoothstep(KeyCue.x, KeyCue.y, Time) * fade;
    float r = smoothstep(RimCue.x, RimCue.y, Time) * fade;

    float3 albedo = float3(0.86, 0.83, 0.78);
    float3 ambient = lerp(float3(0.05, 0.04, 0.035), float3(0.22, 0.26, 0.3), n.y * 0.5 + 0.5);
    float key = saturate(dot(n, normalize(KeyDir)));
    float3 rd = normalize(RimDir);
    float rim = pow(1.0 - saturate(dot(n, v)), 3.0) * saturate(dot(-v, rd)) * max(dot(n, rd) + 0.4, 0.0);
    float3 col = albedo * (ambient * a + float3(1.0, 0.95, 0.88) * key * k) + float3(0.75, 0.9, 1.0) * rim * r * 1.5;
    return float4(col + 0.02, 1.0);
}
