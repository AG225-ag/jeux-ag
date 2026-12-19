import { Tabs } from "expo-router";
import { Text } from "react-native";
import { COLORS } from "@/ui/theme";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.purple,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Promos",
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 18 }}>⌑</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="watchlist"
        options={{
          title: "Ma liste",
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 18 }}>♡</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="plus"
        options={{
          title: "Sources",
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 18 }}>ⓘ</Text>
          ),
        }}
      />
    </Tabs>
  );
}
