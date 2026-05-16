import { Text, View } from "react-native";
import { MargauxAvatar } from "./Margaux";

type Props = {
  role: "user" | "assistant";
  content: string;
};

export function ChatBubble({ role, content }: Props) {
  if (role === "user") {
    return (
      <View
        style={{
          alignSelf: "flex-end",
          maxWidth: "78%",
          backgroundColor: "#1C1611",
          paddingHorizontal: 16,
          paddingVertical: 11,
          borderRadius: 18,
          borderBottomRightRadius: 4,
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            color: "#FAF6EE",
            fontFamily: "Geist_400Regular",
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          {content}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        flexDirection: "row",
        gap: 10,
        marginBottom: 16,
        alignItems: "flex-end",
      }}
    >
      <MargauxAvatar size={28} />
      <View
        style={{
          maxWidth: "78%",
          backgroundColor: "#FAF6EE",
          borderColor: "rgba(28,22,17,0.10)",
          borderWidth: 1,
          paddingHorizontal: 16,
          paddingVertical: 11,
          borderRadius: 18,
          borderBottomLeftRadius: 4,
        }}
      >
        <Text
          style={{
            color: "#1C1611",
            fontFamily: "Geist_400Regular",
            fontSize: 14,
            lineHeight: 20,
          }}
        >
          {content}
        </Text>
      </View>
    </View>
  );
}
