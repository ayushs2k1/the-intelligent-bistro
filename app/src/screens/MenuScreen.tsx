import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MenuItemCard } from "../components/MenuItemCard";
import { Eyebrow, OrnamentRule, Price } from "../components/Margaux";
import { Icon } from "../components/Icons";
import { fetchMenu } from "../lib/api";
import type { MenuItem } from "../lib/types";
import { useCart } from "../store/cart";

const CATS = [
  { id: "tout", label: "Tout" },
  { id: "Entrées", label: "Entrées" },
  { id: "Plats", label: "Plats" },
  { id: "Desserts", label: "Desserts" },
  { id: "Vins", label: "Vins" },
] as const;

type CatId = (typeof CATS)[number]["id"];

export function MenuScreen() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CatId>("tout");
  const { menu, setMenu, add, count, total } = useCart();

  useEffect(() => {
    let cancelled = false;
    fetchMenu()
      .then((m) => {
        if (!cancelled) {
          setMenu(m);
          setLoading(false);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(String(e));
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [setMenu]);

  const filtered = useMemo<MenuItem[]>(() => {
    return menu.filter((m) => {
      if (cat !== "tout" && m.category !== cat) return false;
      if (query) {
        const hay = (m.name + " " + (m.sub ?? "")).toLowerCase();
        if (!hay.includes(query.toLowerCase())) return false;
      }
      return true;
    });
  }, [menu, cat, query]);

  const grouped = useMemo(() => {
    if (cat !== "tout") {
      const c = CATS.find((c) => c.id === cat)!;
      return [{ label: c.label, items: filtered }];
    }
    return CATS.slice(1)
      .map((c) => ({ label: c.label, items: filtered.filter((d) => d.category === c.id) }))
      .filter((g) => g.items.length > 0);
  }, [filtered, cat]);

  return (
    <SafeAreaView className="flex-1 bg-bistro-bone" edges={["top"]}>
      {/* ─── Editorial header ─── */}
      <View className="px-5 pb-2 pt-2">
        <View className="flex-row items-center gap-2.5 mb-3.5">
          <View style={{ flex: 1 }}>
            <Eyebrow>Carte du jour</Eyebrow>
            <Text
              style={{
                fontFamily: "InstrumentSerif_400Regular_Italic",
                fontSize: 22,
                color: "#1C1611",
                lineHeight: 24,
                letterSpacing: -0.2,
                marginTop: 2,
              }}
            >
              Margaux · autumn menu
            </Text>
          </View>
        </View>

        {/* Search */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            backgroundColor: "#FAF6EE",
            borderColor: "rgba(28,22,17,0.10)",
            borderWidth: 1,
            borderRadius: 9999,
            paddingHorizontal: 16,
            height: 42,
            marginBottom: 12,
          }}
        >
          <Icon.Search size={16} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search the menu — or ask Margaux"
            placeholderTextColor="#8A7E6E"
            style={{
              flex: 1,
              color: "#1C1611",
              fontFamily: "Geist_400Regular",
              fontSize: 13,
            }}
          />
        </View>
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 6 }}
        style={{ flexGrow: 0, maxHeight: 48 }}
      >
        {CATS.map((c) => {
          const isActive = c.id === cat;
          return (
            <Pressable
              key={c.id}
              onPress={() => setCat(c.id)}
              style={{
                height: 34,
                paddingHorizontal: 14,
                borderRadius: 9999,
                borderWidth: 1,
                borderColor: isActive ? "#1C1611" : "rgba(28,22,17,0.10)",
                backgroundColor: isActive ? "#1C1611" : "#FAF6EE",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  color: isActive ? "#FAF6EE" : "#3D342B",
                  fontFamily: "Geist_500Medium",
                  fontSize: 12,
                }}
              >
                {c.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#6B1F2C" />
          <Text style={{ marginTop: 12, fontSize: 12, color: "#8A7E6E", fontFamily: "Geist_400Regular" }}>
            Loading the carte…
          </Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-center text-bistro-ink">Couldn't load the menu.</Text>
          <Text className="mt-2 text-center text-xs text-bistro-stone">{error}</Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: 140,
          }}
          showsVerticalScrollIndicator={false}
        >
          {grouped.map((group) => (
            <View key={group.label} style={{ marginBottom: 24 }}>
              <View style={{ marginVertical: 12 }}>
                <OrnamentRule>{group.label}</OrnamentRule>
              </View>
              {group.items.map((item, i) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  onAdd={(it) => add(it)}
                  showBorder={i < group.items.length - 1}
                />
              ))}
            </View>
          ))}
          {filtered.length === 0 && (
            <Text
              style={{
                textAlign: "center",
                padding: 40,
                color: "#8A7E6E",
                fontSize: 13,
                fontFamily: "Geist_400Regular",
              }}
            >
              Nothing found. Try asking Margaux instead.
            </Text>
          )}
        </ScrollView>
      )}

      {/* ─── Floating cart pill ─── */}
      {count() > 0 && (
        <View
          style={{
            position: "absolute",
            left: 20,
            right: 20,
            bottom: 16,
          }}
        >
          <View
            style={{
              height: 56,
              backgroundColor: "#1C1611",
              borderRadius: 9999,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingLeft: 20,
              paddingRight: 8,
              shadowColor: "#1C1611",
              shadowOpacity: 0.3,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 6 },
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: "#6B1F2C",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    color: "#FAF6EE",
                    fontFamily: "Geist_600SemiBold",
                    fontSize: 12,
                    fontVariant: ["tabular-nums"],
                  }}
                >
                  {count()}
                </Text>
              </View>
              <Text
                style={{
                  color: "#FAF6EE",
                  fontFamily: "Geist_500Medium",
                  fontSize: 14,
                }}
              >
                View basket
              </Text>
            </View>
            <View
              style={{
                height: 44,
                paddingHorizontal: 16,
                backgroundColor: "rgba(255,255,255,0.08)",
                borderRadius: 9999,
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Price value={total()} size={14} color="#FAF6EE" />
              <Icon.ChevronRight size={14} color="#FAF6EE" />
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
