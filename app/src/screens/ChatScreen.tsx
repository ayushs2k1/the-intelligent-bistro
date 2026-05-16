import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Speech from "expo-speech";
import * as Haptics from "expo-haptics";
import {
  ExpoSpeechRecognitionModule,
  useSpeechRecognitionEvent,
} from "expo-speech-recognition";
import { ChatBubble } from "../components/ChatBubble";
import { Icon } from "../components/Icons";
import { Eyebrow, MargauxAvatar, OrnamentRule } from "../components/Margaux";
import { TypingDots } from "../components/TypingDots";
import { postChat } from "../lib/api";
import type { ChatMessage } from "../lib/types";
import { useCart } from "../store/cart";

type VoiceState = "idle" | "listening" | "thinking" | "speaking";

const SUGGESTIONS = [
  "I'm hungry — surprise me",
  "Plan a 3-course evening",
  "What's vegetarian?",
  "Show me the wine list",
];

export function ChatScreen() {
  const [transcript, setTranscript] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Bonsoir. I'm Margaux, your host this evening.",
    },
    {
      role: "assistant",
      content:
        "We're running the autumn menu through Sunday — the coq au vin and the tarte tatin are particularly worth your time. Hungry, or just curious?",
    },
  ]);
  const [textInput, setTextInput] = useState("");
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [partialTranscript, setPartialTranscript] = useState("");
  const scrollRef = useRef<ScrollView | null>(null);
  const pulse = useRef(new Animated.Value(0)).current;

  const items = useCart((s) => s.items);
  const applyActions = useCart((s) => s.applyActions);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const finalTranscriptRef = useRef("");

  // ─── Voice pulse animation when listening or speaking ─────────────────────
  useEffect(() => {
    const active = voiceState === "listening" || voiceState === "speaking";
    if (!active) {
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [voiceState, pulse]);

  // ─── Speech recognition events ────────────────────────────────────────────
  useSpeechRecognitionEvent("start", () => {
    setVoiceState("listening");
    setPartialTranscript("");
    finalTranscriptRef.current = "";
  });

  useSpeechRecognitionEvent("result", (event) => {
    const text = event.results?.[0]?.transcript ?? "";
    if (event.isFinal) {
      finalTranscriptRef.current = text;
      setPartialTranscript("");
    } else {
      setPartialTranscript(text);
    }
  });

  useSpeechRecognitionEvent("error", (event) => {
    setVoiceError(`${event.error}: ${event.message ?? ""}`);
    setVoiceState("idle");
    setPartialTranscript("");
  });

  useSpeechRecognitionEvent("end", () => {
    const finalText =
      finalTranscriptRef.current.trim() || partialTranscript.trim();
    setPartialTranscript("");
    if (!finalText) {
      setVoiceState("idle");
      return;
    }
    submitTranscript(finalText);
  });

  // ─── Submit (called from voice and from text input) ───────────────────────
  const submitTranscript = useCallback(
    async (userText: string) => {
      setVoiceState("thinking");
      const userMsg: ChatMessage = { role: "user", content: userText };
      setTranscript((prev) => [...prev, userMsg]);
      try {
        const history = [...transcript, userMsg];
        const result = await postChat(history, itemsRef.current);
        if (result.actions?.length) applyActions(result.actions);
        setTranscript((prev) => [
          ...prev,
          { role: "assistant", content: result.reply },
        ]);
        setVoiceState("speaking");
        Speech.speak(result.reply, {
          language: "en-US",
          rate: 1.0,
          pitch: 1.0,
          onDone: () => setVoiceState("idle"),
          onStopped: () => setVoiceState("idle"),
          onError: () => setVoiceState("idle"),
        });
      } catch (err) {
        setTranscript((prev) => [
          ...prev,
          {
            role: "assistant",
            content: `Forgive me — something went wrong reaching the kitchen. (${String(err)})`,
          },
        ]);
        setVoiceState("idle");
      }
    },
    [transcript, applyActions],
  );

  // ─── Mic tap handler ──────────────────────────────────────────────────────
  const toggleVoice = useCallback(async () => {
    setVoiceError(null);
    Haptics.selectionAsync();
    if (voiceState === "speaking") {
      await Speech.stop();
      setVoiceState("idle");
      return;
    }
    if (voiceState === "listening") {
      ExpoSpeechRecognitionModule.stop();
      return;
    }
    if (voiceState === "thinking") return;
    try {
      const { granted } =
        await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!granted) {
        setVoiceError(
          "Microphone or speech permission denied. Enable both in Settings.",
        );
        return;
      }
      ExpoSpeechRecognitionModule.start({
        lang: "en-US",
        interimResults: true,
        continuous: false,
        addsPunctuation: true,
      });
    } catch (err) {
      setVoiceError(String(err));
      setVoiceState("idle");
    }
  }, [voiceState]);

  // ─── Text input handler ───────────────────────────────────────────────────
  const sendText = useCallback(() => {
    const text = textInput.trim();
    if (!text || voiceState === "thinking") return;
    setTextInput("");
    submitTranscript(text);
  }, [textInput, voiceState, submitTranscript]);

  // ─── Suggestion chip handler ──────────────────────────────────────────────
  const submitSuggestion = (s: string) => {
    Haptics.selectionAsync();
    submitTranscript(s);
  };

  // ─── Auto-scroll ──────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(
      () => scrollRef.current?.scrollToEnd({ animated: true }),
      80,
    );
    return () => clearTimeout(t);
  }, [transcript, partialTranscript, voiceState]);

  // ─── Cleanup on unmount ───────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      Speech.stop().catch(() => {});
      try {
        ExpoSpeechRecognitionModule.stop();
      } catch {}
    };
  }, []);

  const isThinking = voiceState === "thinking";
  const isVoiceActive = voiceState === "listening" || voiceState === "speaking";
  // Suggestions are quick conversation starters — keep them visible between
  // turns so the guest can keep tapping (only hide while Margaux is busy).
  const showSuggestions = !isVoiceActive && !isThinking;

  const orbScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] });
  const orbOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] });

  return (
    <SafeAreaView className="flex-1 bg-bistro-bone" edges={["top"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* ─── Header ─── */}
        <View
          style={{
            paddingHorizontal: 20,
            paddingTop: 4,
            paddingBottom: 14,
            borderBottomColor: "rgba(28,22,17,0.10)",
            borderBottomWidth: 1,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          }}
        >
          <MargauxAvatar size={42} />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "InstrumentSerif_400Regular_Italic",
                fontSize: 22,
                color: "#1C1611",
                lineHeight: 24,
                letterSpacing: -0.2,
              }}
            >
              Margaux
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                marginTop: 2,
              }}
            >
              <View
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: "#4D6951",
                }}
              />
              <Text
                style={{
                  fontFamily: "Geist_400Regular",
                  fontSize: 11,
                  color: "#8A7E6E",
                  letterSpacing: 0.2,
                }}
              >
                Sommelier · répond en quelques secondes
              </Text>
            </View>
          </View>
        </View>

        {/* ─── Messages ─── */}
        <ScrollView
          ref={scrollRef}
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 18,
            paddingBottom: 16,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ paddingHorizontal: 12, marginBottom: 18 }}>
            <OrnamentRule italic={false} size={11}>
              <Text
                style={{
                  fontFamily: "Geist_600SemiBold",
                  fontSize: 10,
                  color: "#B8AE9C",
                  letterSpacing: 1.8,
                }}
              >
                TONIGHT
              </Text>
            </OrnamentRule>
          </View>

          {transcript.map((m, idx) => (
            <ChatBubble key={idx} role={m.role} content={m.content} />
          ))}

          {/* Live partial transcript while user speaks */}
          {partialTranscript ? (
            <View
              style={{
                alignSelf: "flex-end",
                maxWidth: "78%",
                backgroundColor: "rgba(28,22,17,0.05)",
                borderColor: "rgba(28,22,17,0.10)",
                borderWidth: 1,
                paddingHorizontal: 16,
                paddingVertical: 11,
                borderRadius: 18,
                borderBottomRightRadius: 4,
                marginBottom: 16,
              }}
            >
              <Text
                style={{
                  color: "#3D342B",
                  fontFamily: "Geist_400Regular",
                  fontSize: 14,
                  lineHeight: 20,
                  fontStyle: "italic",
                }}
              >
                {partialTranscript}
              </Text>
            </View>
          ) : null}

          {/* Typing indicator — bouncing three dots à la iMessage */}
          {isThinking && (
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
                  backgroundColor: "#FAF6EE",
                  borderColor: "rgba(28,22,17,0.10)",
                  borderWidth: 1,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  borderRadius: 18,
                  borderBottomLeftRadius: 4,
                }}
              >
                <TypingDots />
              </View>
            </View>
          )}

          {/* Voice state badge */}
          {(voiceState === "listening" || voiceState === "speaking") && (
            <View
              style={{
                alignSelf: "center",
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                backgroundColor: "#1C1611",
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 9999,
                marginTop: 4,
              }}
            >
              <View style={{ width: 12, height: 12, justifyContent: "center", alignItems: "center" }}>
                <Animated.View
                  style={{
                    position: "absolute",
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: voiceState === "speaking" ? "#E8C97A" : "#6B1F2C",
                    opacity: orbOpacity,
                    transform: [{ scale: orbScale }],
                  }}
                />
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: voiceState === "speaking" ? "#E8C97A" : "#6B1F2C",
                  }}
                />
              </View>
              <Text
                style={{
                  color: "#FAF6EE",
                  fontFamily: "Geist_500Medium",
                  fontSize: 11,
                  letterSpacing: 1.4,
                }}
              >
                {voiceState === "speaking" ? "MARGAUX SPEAKING" : "LISTENING"}
              </Text>
            </View>
          )}
        </ScrollView>

        {/* ─── Suggestion chips ─── */}
        {showSuggestions && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingTop: 4,
              paddingBottom: 8,
              gap: 8,
            }}
            style={{ flexGrow: 0 }}
          >
            {SUGGESTIONS.map((s) => (
              <Pressable
                key={s}
                onPress={() => submitSuggestion(s)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  height: 34,
                  paddingHorizontal: 12,
                  backgroundColor: "#FAF6EE",
                  borderColor: "rgba(28,22,17,0.10)",
                  borderWidth: 1,
                  borderRadius: 9999,
                }}
              >
                <Icon.Sparkle size={12} color="#6B1F2C" />
                <Text
                  style={{
                    color: "#3D342B",
                    fontFamily: "Geist_500Medium",
                    fontSize: 12,
                  }}
                >
                  {s}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {voiceError && (
          <Text
            style={{
              fontSize: 11,
              color: "#8B2C2C",
              textAlign: "center",
              paddingHorizontal: 24,
              marginBottom: 4,
            }}
          >
            {voiceError}
          </Text>
        )}

        {/* ─── Input row ─── */}
        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 10,
            paddingBottom: 18,
            borderTopColor: "rgba(28,22,17,0.10)",
            borderTopWidth: 1,
            backgroundColor: "#F3ECDF",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              backgroundColor: "#FAF6EE",
              borderColor: "rgba(28,22,17,0.10)",
              borderWidth: 1,
              borderRadius: 9999,
              paddingLeft: 18,
              paddingRight: 6,
              height: 50,
            }}
          >
            <TextInput
              value={textInput}
              onChangeText={setTextInput}
              placeholder="Ask Margaux anything…"
              placeholderTextColor="#8A7E6E"
              editable={voiceState !== "thinking" && voiceState !== "listening"}
              style={{
                flex: 1,
                color: "#1C1611",
                fontFamily: "Geist_400Regular",
                fontSize: 14,
              }}
              onSubmitEditing={sendText}
              returnKeyType="send"
            />
            <Pressable
              onPress={toggleVoice}
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor:
                  voiceState === "listening"
                    ? "#6B1F2C"
                    : voiceState === "speaking"
                      ? "#1C1611"
                      : "transparent",
              }}
            >
              <Icon.Mic
                size={18}
                color={
                  voiceState === "listening" || voiceState === "speaking"
                    ? "#FAF6EE"
                    : "#8A7E6E"
                }
              />
            </Pressable>
            <Pressable
              onPress={sendText}
              disabled={!textInput.trim() || voiceState === "thinking"}
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: textInput.trim() ? "#1C1611" : "rgba(28,22,17,0.10)",
              }}
            >
              <Icon.Send
                size={14}
                color={textInput.trim() ? "#FAF6EE" : "#8A7E6E"}
              />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
