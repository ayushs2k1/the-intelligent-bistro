import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { CartItemRow } from "../components/CartItemRow";
import { Eyebrow, Hairline, Price } from "../components/Margaux";
import { Icon } from "../components/Icons";
import { useCart } from "../store/cart";

const SERVICE_RATE = 0.10; // 10% service compris

export function CartScreen() {
  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);

  const subtotal = items.reduce((s, c) => s + c.unitPrice * c.quantity, 0);
  const service = subtotal * SERVICE_RATE;
  const total = subtotal + service;
  const itemCount = items.reduce((s, c) => s + c.quantity, 0);

  if (items.length === 0) {
    return (
      <SafeAreaView className="flex-1 bg-bistro-bone" edges={["top"]}>
        <View className="px-5 pb-2 pt-2">
          <Eyebrow>Your table</Eyebrow>
          <Text
            style={{
              fontFamily: "InstrumentSerif_400Regular_Italic",
              fontSize: 30,
              color: "#1C1611",
              lineHeight: 32,
              marginTop: 4,
              letterSpacing: -0.4,
            }}
          >
            For tonight
          </Text>
        </View>
        <View className="flex-1 items-center justify-center px-8">
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              backgroundColor: "#FAF6EE",
              borderWidth: 1,
              borderColor: "rgba(28,22,17,0.10)",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 18,
            }}
          >
            <Icon.Bag size={32} color="#8A7E6E" />
          </View>
          <Text
            style={{
              fontFamily: "InstrumentSerif_400Regular_Italic",
              fontSize: 26,
              color: "#1C1611",
              marginBottom: 8,
              letterSpacing: -0.3,
            }}
          >
            Your table is empty
          </Text>
          <Text
            style={{
              fontFamily: "Geist_400Regular",
              fontSize: 13,
              color: "#8A7E6E",
              textAlign: "center",
              lineHeight: 20,
              maxWidth: 260,
            }}
          >
            Ask Margaux what's running tonight, or browse the carte yourself.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bistro-bone" edges={["top"]}>
      <View
        className="px-5 pb-2 pt-2"
        style={{
          flexDirection: "row",
          alignItems: "flex-end",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Eyebrow>Your table</Eyebrow>
          <Text
            style={{
              fontFamily: "InstrumentSerif_400Regular_Italic",
              fontSize: 30,
              color: "#1C1611",
              lineHeight: 32,
              marginTop: 4,
              letterSpacing: -0.4,
            }}
          >
            For tonight
          </Text>
          <Text
            style={{
              fontFamily: "Geist_400Regular",
              fontSize: 12,
              color: "#8A7E6E",
              marginTop: 4,
              letterSpacing: 0.2,
            }}
          >
            {itemCount} {itemCount === 1 ? "item" : "items"} · service included
          </Text>
        </View>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            clear();
          }}
          style={{
            paddingHorizontal: 10,
            paddingVertical: 6,
          }}
        >
          <Text
            style={{
              fontFamily: "Geist_500Medium",
              fontSize: 12,
              color: "#8A7E6E",
              letterSpacing: 0.3,
            }}
          >
            Clear
          </Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 320 }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            backgroundColor: "#FAF6EE",
            borderRadius: 18,
            borderWidth: 1,
            borderColor: "rgba(28,22,17,0.10)",
            overflow: "hidden",
          }}
        >
          {items.map((it, idx) => (
            <CartItemRow
              key={`${it.itemId}-${it.size ?? ""}`}
              item={it}
              isLast={idx === items.length - 1}
              onInc={() => setQuantity(it.itemId, it.quantity + 1, it.size)}
              onDec={() => setQuantity(it.itemId, it.quantity - 1, it.size)}
              onRemove={() => remove(it.itemId, it.size)}
            />
          ))}
        </View>

        <View style={{ marginTop: 24, marginBottom: 8 }}>
          <Eyebrow>Order summary</Eyebrow>
        </View>
        <View
          style={{
            backgroundColor: "#FAF6EE",
            borderRadius: 18,
            borderWidth: 1,
            borderColor: "rgba(28,22,17,0.10)",
            padding: 16,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <Text
              style={{
                fontFamily: "Geist_400Regular",
                fontSize: 13,
                color: "#8A7E6E",
              }}
            >
              Subtotal
            </Text>
            <Price value={subtotal} size={13} color="#3D342B" />
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 12,
            }}
          >
            <Text
              style={{
                fontFamily: "Geist_400Regular",
                fontSize: 13,
                color: "#8A7E6E",
              }}
            >
              Service (10%)
            </Text>
            <Price value={service} size={13} color="#3D342B" />
          </View>
          <Hairline />
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginTop: 12,
            }}
          >
            <Text
              style={{
                fontFamily: "Geist_500Medium",
                fontSize: 13,
                color: "#1C1611",
              }}
            >
              Total
            </Text>
            <Text
              style={{
                fontFamily: "InstrumentSerif_400Regular_Italic",
                fontSize: 28,
                color: "#1C1611",
                letterSpacing: -0.3,
                fontVariant: ["tabular-nums"],
              }}
            >
              <Text style={{ opacity: 0.5, fontSize: 20 }}>€</Text>
              {total.toFixed(2)}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky checkout */}
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: 24,
          backgroundColor: "#F3ECDF",
          borderTopWidth: 1,
          borderTopColor: "rgba(28,22,17,0.10)",
        }}
      >
        <Pressable
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert("À table!", "Your table will be ready shortly.");
            clear();
          }}
          style={({ pressed }) => ({
            height: 54,
            backgroundColor: "#6B1F2C",
            borderRadius: 9999,
            alignItems: "center",
            justifyContent: "center",
            flexDirection: "row",
            gap: 10,
            opacity: pressed ? 0.9 : 1,
          })}
        >
          <Text
            style={{
              color: "#FAF6EE",
              fontFamily: "Geist_500Medium",
              fontSize: 15,
              letterSpacing: 0.2,
            }}
          >
            Send to the kitchen
          </Text>
          <Text
            style={{
              color: "#FAF6EE",
              fontFamily: "Geist_500Medium",
              fontSize: 15,
              opacity: 0.6,
            }}
          >
            ·
          </Text>
          <Price value={total} size={15} color="#FAF6EE" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
