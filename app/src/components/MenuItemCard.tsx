import { Image, Pressable, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Icon } from "./Icons";
import { Price } from "./Margaux";
import type { MenuItem } from "../lib/types";

type Props = {
  item: MenuItem;
  onAdd: (item: MenuItem) => void;
  showBorder?: boolean;
};

// Editorial menu row — Margaux design.
// Square dish thumbnail · italic serif title · subtitle · price + add fab.
export function MenuItemCard({ item, onAdd, showBorder = true }: Props) {
  const isChefPick = item.tags?.includes("chef-pick");
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 14,
        paddingVertical: 14,
        borderBottomWidth: showBorder ? 1 : 0,
        borderBottomColor: "rgba(28,22,17,0.10)",
      }}
    >
      <View style={{ width: 92, height: 92, borderRadius: 14, overflow: "hidden" }}>
        <Image source={{ uri: item.image }} style={{ width: "100%", height: "100%" }} />
        {isChefPick && (
          <View
            style={{
              position: "absolute",
              top: 6,
              left: 6,
              backgroundColor: "#6B1F2C",
              paddingHorizontal: 6,
              paddingVertical: 3,
              borderRadius: 6,
            }}
          >
            <Text
              style={{
                color: "#FAF6EE",
                fontFamily: "Geist_500Medium",
                fontSize: 9,
                letterSpacing: 0.7,
              }}
            >
              ★ CHEF
            </Text>
          </View>
        )}
      </View>

      <View style={{ flex: 1, flexDirection: "column" }}>
        <Text
          style={{
            fontFamily: "InstrumentSerif_400Regular_Italic",
            fontSize: 21,
            color: "#1C1611",
            lineHeight: 23,
            marginBottom: 4,
            letterSpacing: -0.2,
          }}
          numberOfLines={1}
        >
          {item.name}
        </Text>
        {item.sub && (
          <Text
            style={{
              fontFamily: "Geist_400Regular",
              fontSize: 11,
              color: "#8A7E6E",
              lineHeight: 15,
              marginBottom: 6,
            }}
            numberOfLines={2}
          >
            {item.sub}
          </Text>
        )}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: "auto",
          }}
        >
          <Price value={item.price} size={14} />
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onAdd(item);
            }}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: "#1C1611",
              alignItems: "center",
              justifyContent: "center",
              shadowColor: "#1C1611",
              shadowOpacity: 0.18,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            <Icon.Plus size={14} color="#FAF6EE" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
