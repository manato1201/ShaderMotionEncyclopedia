// 枠をくぐって別の場所へ(HLSL / Shader Model 6.0)
// 場所ごとの物のピクセルシェーダーで、カメラから画素の点への線が枠の開口を通ったかを調べ、見えない場所の画素を clip で捨てる。
// 枠の面より手前の場所が A(0)、奥が B(1)。この素材の物が属する場所を World に入れる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Portal : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    PortalOn;     // 0 = カットで切り替え、1 = 枠の中だけ別の場所
    float4   PortalRect;   // 開口の中心 x・半幅・高さ・枠の面の z
    float    WorldId;      // この物の場所(0 = A、1 = B)
    float3   _pad;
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

float VisibleWorld(float3 cam, float3 p)
{
    float viewW = cam.z >= PortalRect.w ? 0.0 : 1.0;
    float cz = cam.z - PortalRect.w, pz = p.z - PortalRect.w;
    if (PortalOn < 0.5 || cz * pz >= 0.0) return viewW;
    float3 x = cam + (p - cam) * (cz / (cz - pz));
    bool inside = abs(x.x - PortalRect.x) < PortalRect.y && x.y > 0.0 && x.y < PortalRect.z;
    return inside ? 1.0 - viewW : viewW;
}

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
    clip(0.5 - abs(VisibleWorld(CameraPos, i.world) - WorldId));   // 違う場所なら捨てる
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 baseCol = lerp(float3(0.8, 0.77, 0.72), float3(0.2, 0.75, 0.7), WorldId);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}
