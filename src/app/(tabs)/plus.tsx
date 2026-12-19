import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Eyebrow, Screen } from "@/ui/components";
import { COLORS } from "@/ui/theme";

const FEATURES = [
  {
    icon: "↗",
    title: "Alertes plus rapides",
    description: "Être prévenu quand un jeu passe sous le prix choisi.",
  },
  {
    icon: "⌁",
    title: "Historique détaillé",
    description: "Repérer les meilleures périodes pour acheter.",
  },
  {
    icon: "◎",
    title: "Comparaison étendue",
    description: "Comparer davantage de boutiques et de régions.",
  },
];

export default function PlusScreen() {
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Eyebrow>LE GAMING, SANS SE RUINER</Eyebrow>
        <Text style={styles.title}>AG<Text style={styles.plus}>+</Text></Text>
        <Text style={styles.subtitle}>
          Une offre pensée pour trouver tes prochains jeux au bon moment.
        </Text>

        <View style={styles.heroCard}>
          <View style={styles.glowOne} />
          <View style={styles.glowTwo} />
          <View style={styles.heroIcon}>
            <Text style={styles.sparkle}>✦</Text>
          </View>
          <Text style={styles.heroEyebrow}>UNE PISTE PREMIUM</Text>
          <Text style={styles.heroTitle}>De meilleurs prix,{ "\n" }plus souvent.</Text>
          <Text style={styles.heroBody}>
            Une formule facultative pourrait compléter une version gratuite
            financée en partie par des liens partenaires.
          </Text>
          <View style={styles.comingSoon}>
            <Text style={styles.comingSoonText}>OFFRE À VALIDER · PAS À VENDRE</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Fonctions envisagées</Text>
        {FEATURES.map((feature) => (
          <View key={feature.title} style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Text style={styles.featureGlyph}>{feature.icon}</Text>
            </View>
            <View style={styles.featureCopy}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>{feature.description}</Text>
            </View>
          </View>
        ))}

        <View style={styles.businessCard}>
          <Text style={styles.businessTitle}>Modèle économique à tester</Text>
          <Text style={styles.businessBody}>
            Liens affiliés clairement signalés et abonnement optionnel pour des
            outils avancés. Aucun partenariat, paiement ou suivi de prix réel
            n’est activé dans cette démo; la rentabilité n’est pas garantie.
          </Text>
        </View>

        <Link href="/" asChild>
          <Pressable style={styles.backButton}>
            <Text style={styles.backButtonText}>Voir les promos de démo</Text>
          </Pressable>
        </Link>
        <Text style={styles.legalNote}>
          AG+ est une proposition de produit, pas un abonnement disponible.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 30,
  },
  title: {
    color: COLORS.text,
    fontSize: 38,
    fontWeight: "900",
    letterSpacing: -1,
    marginTop: 5,
  },
  plus: {
    color: COLORS.purple,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
    marginBottom: 20,
  },
  heroCard: {
    backgroundColor: "#211D38",
    borderColor: "#544A7D",
    borderWidth: 1,
    borderRadius: 23,
    padding: 21,
    overflow: "hidden",
    marginBottom: 25,
  },
  glowOne: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "#55418D",
    opacity: 0.18,
    right: -40,
    top: -50,
  },
  glowTwo: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#9676E8",
    opacity: 0.12,
    right: 35,
    top: 45,
  },
  heroIcon: {
    height: 49,
    width: 49,
    borderRadius: 16,
    backgroundColor: "#403363",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },
  sparkle: {
    color: "#E8DCFF",
    fontSize: 27,
  },
  heroEyebrow: {
    color: "#B9A8F5",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.2,
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 27,
    fontWeight: "900",
    lineHeight: 32,
    marginTop: 9,
  },
  heroBody: {
    color: "#C1BDD3",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },
  comingSoon: {
    alignSelf: "flex-start",
    backgroundColor: "#332B1E",
    borderColor: "#6E5B37",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
    marginTop: 17,
  },
  comingSoonText: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.4,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 8,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  featureIcon: {
    height: 39,
    width: 39,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  featureGlyph: {
    color: COLORS.purple,
    fontSize: 20,
    fontWeight: "700",
  },
  featureCopy: {
    flex: 1,
    marginLeft: 11,
  },
  featureTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "700",
  },
  featureDescription: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  businessCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 15,
    marginTop: 20,
  },
  businessTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "800",
  },
  businessBody: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
  },
  backButton: {
    alignItems: "center",
    borderRadius: 13,
    backgroundColor: COLORS.purple,
    paddingVertical: 13,
    marginTop: 17,
  },
  backButtonText: {
    color: "#160F2E",
    fontSize: 13,
    fontWeight: "900",
  },
  legalNote: {
    color: "#68748C",
    fontSize: 10,
    textAlign: "center",
    marginTop: 12,
  },
});
