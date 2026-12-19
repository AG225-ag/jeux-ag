import { NativeTabs } from "expo-router/native-tabs";
import { COLORS } from "@/ui/theme";

export default function TabsLayout() {
  return (
    <NativeTabs
      backgroundColor={COLORS.surface}
      tintColor={COLORS.purple}
      labelStyle={{ color: COLORS.muted }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Promos</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "tag", selected: "tag.fill" }}
          md="sell"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="watchlist">
        <NativeTabs.Trigger.Label>Ma liste</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "heart", selected: "heart.fill" }}
          md="favorite"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="plus">
        <NativeTabs.Trigger.Label>AG+</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "sparkles", selected: "sparkles" }}
          md="auto_awesome"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
