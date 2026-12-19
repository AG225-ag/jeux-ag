import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { DealsStateProvider } from "@/state/DealsState";
import { StorageNotice } from "@/ui/StorageNotice";
import { COLORS } from "@/ui/theme";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <DealsStateProvider>
        <StatusBar style="light" />
        <StorageNotice />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.background },
          }}
        />
      </DealsStateProvider>
    </SafeAreaProvider>
  );
}
