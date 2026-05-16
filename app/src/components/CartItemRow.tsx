import { Pressable, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Icon } from "./Icons";
import { Price } from "./Margaux";
import type { CartItem } from "../lib/types";

type Props = {
  item: CartItem;
  isLast?: boolean;
  onInc: () => void;
  onDec: () => void;
  onRemove: () => void;
};

export function CartItemRow({ item, isLast, onInc, onDec, onRemove }: Props) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: "rgba(28,22,17,0.10)",
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "InstrumentSerif_400Regular_Italic",
            fontSize: 18,
            color: "#1C1611",
            lineHeight: 22,
            letterSpacing: -0.2,
          }}
          numberOfLines={1}
        >
          {item.name}
        </Text>
        {item.size && (
          <Text
            style={{
              fontFamily: "Geist_400Regular",
              fontSize: 11,
              color: "#8A7E6E",
              marginTop: 2,
              letterSpacing: 0.2,
            }}
          >
            {item.size}
          </Text>
        )}
        <View style={{ marginTop: 4 }}>
          <Price value={item.unitPrice * item.quantity} size={13} color="#3D342B" />
        </View>
      </View>

      {/* Quantity stepper */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#F3ECDF",
          borderRadius: 9999,
          paddingHorizontal: 2,
        }}
      >
        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            onDec();
          }}
          style={{
            width: 32,
            height: 32,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon.Minus size={12} color="#1C1611" />
        </Pressable>
        <Text
          style={{
            minWidth: 18,
            textAlign: "center",
            fontFamily: "Geist_500Medium",
            fontSize: 13,
            color: "#1C1611",
            fontVariant: ["tabular-nums"],
          }}
        >
          {item.quantity}
        </Text>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            onInc();
          }}
          style={{
            width: 32,
            height: 32,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon.Plus size={12} color="#1C1611" />
        </Pressable>
      </View>
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onRemove();
        }}
        hitSlop={8}
      >
        <Icon.Close size={14} color="#8A7E6E" />
      </Pressable>
    </View>
  );
}
