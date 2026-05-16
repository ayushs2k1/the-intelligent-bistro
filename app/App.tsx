import "./global.css";
import { useEffect } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { setAudioModeAsync } from "expo-audio";
import Svg, { Path } from "react-native-svg";
import { Text, View } from "react-native";
import {
  useFonts,
  InstrumentSerif_400Regular,
  InstrumentSerif_400Regular_Italic,
} from "@expo-google-fonts/instrument-serif";
import {
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  Geist_700Bold,
} from "@expo-google-fonts/geist";
import { MenuScreen } from "./src/screens/MenuScreen";
import { CartScreen } from "./src/screens/CartScreen";
import { ChatScreen } from "./src/screens/ChatScreen";
import { useCart } from "./src/store/cart";

const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    background: "#F3ECDF", // bone
    card: "#F3ECDF",
    text: "#1C1611", // ink
    border: "rgba(28,22,17,0.10)",
    primary: "#6B1F2C", // bordeaux
    notification: "#6B1F2C",
  },
};

// Hairline SVG icons matching the Margaux design system (1.6 stroke, ink color).
const TabIcon = ({
  name,
  focused,
}: {
  name: "menu" | "host" | "cart";
  focused: boolean;
}) => {
  const color = focused ? "#1C1611" : "#8A7E6E";
  if (name === "menu") {
    // Knife & fork
    return (
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <Path
          d="M7 3v18M7 3l-2 4v4h4V7L7 3M17 3v18M19 3v8c0 1.5-1 3-3 3"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }
  if (name === "host") {
    // Sparkle (Margaux's mark in tab nav)
    return (
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"
          fill={color}
        />
      </Svg>
    );
  }
  // Cart bag
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 8h14l-1 12H6L5 8z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <Path
        d="M9 8V6a3 3 0 016 0v2"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </Svg>
  );
};

function CartTabIcon({ focused }: { focused: boolean }) {
  const count = useCart((s) => s.count());
  return (
    <View>
      <TabIcon name="cart" focused={focused} />
      {count > 0 && (
        <View
          style={{
            position: "absolute",
            top: -6,
            right: -10,
            minWidth: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: "#6B1F2C",
            paddingHorizontal: 4,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              color: "#FAF6EE",
              fontSize: 11,
              fontWeight: "700",
              fontVariant: ["tabular-nums"],
            }}
          >
            {count}
          </Text>
        </View>
      )}
    </View>
  );
}

export default function App() {
  const [loaded] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
  });

  // Configure iOS audio so TTS plays through the speaker even when the
  // physical silent switch is on (default category respects silent mode).
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: true,
    }).catch(() => {});
  }, []);

  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: "#F3ECDF" }}>
      <SafeAreaProvider>
        <>
          <StatusBar style="dark" />
          <NavigationContainer theme={navTheme}>
            <Tab.Navigator
              screenOptions={{
                headerShown: false,
                tabBarStyle: {
                  backgroundColor: "#F3ECDF",
                  borderTopColor: "rgba(28,22,17,0.10)",
                  height: 84,
                  paddingTop: 10,
                  paddingBottom: 24,
                },
                tabBarActiveTintColor: "#1C1611",
                tabBarInactiveTintColor: "#8A7E6E",
                tabBarLabelStyle: {
                  fontSize: 10,
                  fontFamily: "Geist_500Medium",
                  letterSpacing: 1.5,
                  textTransform: "uppercase",
                  marginTop: 2,
                },
              }}
            >
              <Tab.Screen
                name="Menu"
                component={MenuScreen}
                options={{
                  tabBarLabel: "Carte",
                  tabBarIcon: ({ focused }) => <TabIcon name="menu" focused={focused} />,
                }}
              />
              <Tab.Screen
                name="Host"
                component={ChatScreen}
                options={{
                  tabBarLabel: "Margaux",
                  tabBarIcon: ({ focused }) => <TabIcon name="host" focused={focused} />,
                }}
              />
              <Tab.Screen
                name="Cart"
                component={CartScreen}
                options={{
                  tabBarLabel: "Table",
                  tabBarIcon: ({ focused }) => <CartTabIcon focused={focused} />,
                }}
              />
            </Tab.Navigator>
          </NavigationContainer>
        </>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
