import { Text, View } from "react-native";

// ─── Eyebrow / small caps label ───
export function Eyebrow({
  children,
  ornament = false,
  color = "#8A7E6E",
}: {
  children: React.ReactNode;
  ornament?: boolean;
  color?: string;
}) {
  return (
    <View className="flex-row items-center gap-2.5">
      {ornament && <View style={{ height: 1, width: 16, backgroundColor: "#B8AE9C" }} />}
      <Text
        style={{
          fontFamily: "Geist_600SemiBold",
          fontSize: 10,
          letterSpacing: 1.8,
          color,
        }}
      >
        {String(children).toUpperCase()}
      </Text>
      {ornament && <View style={{ height: 1, width: 16, backgroundColor: "#B8AE9C" }} />}
    </View>
  );
}

// ─── Price — tabular numerals with currency symbol ───
export function Price({
  value,
  size = 14,
  currency = "€",
  color = "#1C1611",
}: {
  value: number;
  size?: number;
  currency?: string;
  color?: string;
}) {
  return (
    <Text
      style={{
        fontFamily: "Geist_500Medium",
        fontSize: size,
        color,
        fontVariant: ["tabular-nums"],
      }}
    >
      <Text style={{ opacity: 0.6 }}>{currency}</Text>
      {value.toFixed(0) === value.toString() ? value : value.toFixed(2)}
    </Text>
  );
}

// ─── Hairline divider ───
export function Hairline({ inset = 0 }: { inset?: number }) {
  return (
    <View
      style={{
        height: 1,
        marginHorizontal: inset,
        backgroundColor: "rgba(28,22,17,0.10)",
      }}
    />
  );
}

// ─── Ornament rule — divider with optional label between ─── ─── ───
export function OrnamentRule({
  children,
  italic = true,
  color = "#1C1611",
  size = 18,
}: {
  children?: React.ReactNode;
  italic?: boolean;
  color?: string;
  size?: number;
}) {
  return (
    <View className="flex-row items-center gap-3">
      <View style={{ flex: 1, height: 1, backgroundColor: "rgba(28,22,17,0.10)" }} />
      {children && (
        <Text
          style={{
            fontFamily: italic
              ? "InstrumentSerif_400Regular_Italic"
              : "InstrumentSerif_400Regular",
            fontSize: size,
            color,
            letterSpacing: -0.2,
          }}
        >
          {children}
        </Text>
      )}
      <View style={{ flex: 1, height: 1, backgroundColor: "rgba(28,22,17,0.10)" }} />
    </View>
  );
}

// ─── Margaux avatar — italic "M" in a circle ───
export function MargauxAvatar({
  size = 36,
  tone = "bordeaux",
}: {
  size?: number;
  tone?: "bordeaux" | "ink" | "cream";
}) {
  const bg = tone === "bordeaux" ? "#6B1F2C" : tone === "ink" ? "#1C1611" : "#FAF6EE";
  const fg = tone === "cream" ? "#1C1611" : "#FAF6EE";
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          color: fg,
          fontFamily: "InstrumentSerif_400Regular_Italic",
          fontSize: size * 0.62,
          lineHeight: size * 0.62,
          marginTop: size * 0.04,
        }}
      >
        M
      </Text>
    </View>
  );
}
