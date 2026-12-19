import { PropsWithChildren } from "react";
import {
  Pressable,
  PressableProps,
  StyleSheet,
  Text,
  TextStyle,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "@/ui/theme";

export function Screen({ children }: PropsWithChildren) {
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      {children}
    </SafeAreaView>
  );
}

type ChipProps = Omit<PressableProps, "style"> & {
  selected?: boolean;
  children: string;
};

export function Chip({ children, selected = false, ...props }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        pressed && styles.pressed,
      ]}
      {...props}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {children}
      </Text>
    </Pressable>
  );
}

export function Eyebrow({ children }: PropsWithChildren) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function PageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.pageHeader}>
      <Text style={styles.pageTitle}>{title}</Text>
      <Text style={styles.pageSubtitle}>{subtitle}</Text>
    </View>
  );
}

export function SectionTitle({
  title,
  trailing,
}: {
  title: string;
  trailing?: string;
}) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionText}>{title}</Text>
      {trailing ? <Text style={styles.trailing}>{trailing}</Text> : null}
    </View>
  );
}

export function InlineLabel({
  children,
  color = COLORS.muted,
  style,
}: PropsWithChildren<{ color?: string; style?: TextStyle }>) {
  return <Text style={[styles.inlineLabel, { color }, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  chip: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    marginRight: 8,
  },
  chipSelected: {
    backgroundColor: COLORS.purpleSoft,
    borderColor: COLORS.purple,
  },
  chipText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  chipTextSelected: {
    color: "#DCD5FF",
  },
  pressed: {
    opacity: 0.78,
  },
  eyebrow: {
    color: COLORS.purple,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  pageHeader: {
    marginBottom: 22,
  },
  pageTitle: {
    color: COLORS.text,
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  pageSubtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  sectionTitle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionText: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "700",
  },
  trailing: {
    color: COLORS.muted,
    fontSize: 12,
  },
  inlineLabel: {
    fontSize: 12,
    lineHeight: 18,
  },
});
