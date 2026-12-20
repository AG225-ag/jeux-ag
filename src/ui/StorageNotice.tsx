import { StyleSheet, Text, View } from "react-native";
import { useDealsState } from "@/state/DealsState";
import { COLORS } from "@/ui/theme";

export function StorageNotice() {
  const { storageError } = useDealsState();
  if (!storageError) return null;

  return (
    <View accessibilityRole="alert" style={styles.notice}>
      <Text style={styles.title}>Mode temporaire</Text>
      <Text style={styles.message}>
        Les données locales ne sont pas disponibles : {storageError} Les
        changements de cette session ne seront pas enregistrés.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    backgroundColor: "#35252A",
    borderBottomWidth: 1,
    borderBottomColor: "#71434D",
  },
  title: {
    color: COLORS.red,
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 3,
  },
  message: {
    color: COLORS.text,
    fontSize: 12,
    lineHeight: 17,
  },
});
