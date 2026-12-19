import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { GameDeal } from "@/data/games";
import {
  bestOffer,
  discountPercent,
  formatPrice,
} from "@/domain/gameDeals";
import { fetchSteamGame } from "@/services/steam";
import { useDealsState } from "@/state/DealsState";
import { Eyebrow, Screen } from "@/ui/components";
import { COLORS } from "@/ui/theme";

export function generateStaticParams(): { id: string }[] {
  return [];
}

export default function GameDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const coverHeight = Math.min(340, Math.max(190, width * 0.28));
  const [game, setGame] = useState<GameDeal | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setLoadError(null);
      fetchSteamGame(id)
        .then((result) => {
          if (!active) return;
          if (result) {
            setGame(result);
          } else {
            setGame(null);
            setLoadError("Ce résultat Steam n’est pas une fiche de jeu disponible.");
          }
        })
        .catch((cause: unknown) => {
          if (!active) return;
          setGame(null);
          setLoadError(
            cause instanceof Error
              ? cause.message
              : "Impossible de charger la fiche Steam.",
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [id]);
  const {
    state,
    hydrated,
    toggleSaved,
    savePriceTarget,
    clearPriceTarget,
  } = useDealsState();
  const currentAlert = state.priceAlerts.find((alert) => alert.gameId === id);
  const [targetDraft, setTargetDraft] = useState<{
    gameId: string;
    value: string;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const targetInput =
    targetDraft?.gameId === id
      ? targetDraft.value
      : currentAlert
        ? currentAlert.targetPrice.toFixed(2).replace(".", ",")
        : "";

  if (!game) {
    return (
      <Screen>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>
            {loading ? "Chargement de Steam…" : "Jeu indisponible"}
          </Text>
          {!loading && loadError ? (
            <Text style={styles.loadError}>{loadError}</Text>
          ) : null}
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Retour</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const sortedOffers = [...game.offers].sort((a, b) => a.price - b.price);
  const best = bestOffer(game);
  const gameId = game.id;

  function handleSaveTarget() {
    if (!best) {
      setFormError("Steam n’affiche pas de prix utilisable pour ce jeu.");
      setSavedMessage(null);
      return;
    }
    const normalized = targetInput.trim().replace(",", ".");
    const target = Number(normalized);
    if (!normalized || !Number.isFinite(target) || target <= 0) {
      setFormError("Entre un prix cible supérieur à 0 €.");
      setSavedMessage(null);
      return;
    }
    try {
      savePriceTarget(gameId, target);
      setFormError(null);
      setSavedMessage("Prix cible enregistré sur cet appareil.");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Impossible d’enregistrer ce seuil.",
      );
      setSavedMessage(null);
    }
  }

  async function handleOpenSteam() {
    if (!game) return;
    const offer = bestOffer(game);
    if (!offer) return;
    try {
      await Linking.openURL(offer.url);
      setLinkError(null);
    } catch {
      setLinkError("Impossible d’ouvrir la page Steam sur cet appareil.");
    }
  }

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backLink}
        >
          <Text style={styles.backChevron}>‹</Text>
          <Text style={styles.backText}>Retour aux promos</Text>
        </Pressable>

        <View
          style={[
            styles.cover,
            { backgroundColor: game.accent, height: coverHeight },
          ]}
        >
          {game.imageUrl ? (
            <Image
              accessibilityLabel={`Illustration de ${game.title}`}
              resizeMode="cover"
              source={{ uri: game.imageUrl }}
              style={styles.coverImage}
            />
          ) : (
            <Text style={styles.coverGlyph}>{game.artwork}</Text>
          )}
          <View style={styles.coverTop}>
            <Text style={styles.demoStamp}>STEAM · FRANCE · EUR</Text>
            {best && discountPercent(game) > 0 ? (
              <Text style={styles.discountBadge}>-{discountPercent(game)}%</Text>
            ) : null}
          </View>
          <Text style={styles.coverGenre}>{game.genre}</Text>
        </View>

        <View style={styles.gameHeading}>
          <View style={styles.headingCopy}>
            <Eyebrow>PRIX STEAM EN FRANCE</Eyebrow>
            <Text style={[styles.title, width >= 820 && styles.titleWide]}>
              {game.title}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              state.savedGameIds.includes(game.id)
                ? "Retirer des favoris"
                : "Ajouter aux favoris"
            }
            onPress={() => toggleSaved(game.id)}
            style={styles.favoriteButton}
          >
            <Text
              style={[
                styles.favoriteGlyph,
                state.savedGameIds.includes(game.id) && styles.favoriteActive,
              ]}
            >
              {state.savedGameIds.includes(game.id) ? "♥" : "♡"}
            </Text>
          </Pressable>
        </View>

        <Text style={styles.description}>{game.description}</Text>

        <View style={styles.bestPrice}>
          <View>
            <Text style={styles.bestLabel}>PRIX STEAM FRANCE</Text>
            <Text style={styles.bestValue}>
              {best
                ? formatPrice(best.price, best.currency)
                : game.isFree
                  ? "Gratuit"
                  : "Indisponible"}
            </Text>
          </View>
          <View style={styles.bestStore}>
            <Text style={styles.bestStoreName}>Steam</Text>
            <Text style={styles.bestPlatform}>Chargé à l’ouverture</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Prix en boutique</Text>
          <Text style={styles.demoText}>Source directe</Text>
        </View>
        {sortedOffers.length ? (
          sortedOffers.map((offer) => (
            <View key={`${offer.store}-${offer.platform}`} style={styles.offerRow}>
              <View style={styles.storeMark}>
                <Text style={styles.storeMarkText}>
                  {offer.store.slice(0, 1)}
                </Text>
              </View>
              <View style={styles.offerInfo}>
                <Text style={styles.storeName}>{offer.store}</Text>
                <Text style={styles.storePlatform}>{offer.platform}</Text>
              </View>
              <View style={styles.offerPriceBlock}>
                <Text style={styles.offerPrice}>
                  {formatPrice(offer.price, offer.currency)}
                </Text>
                {offer.regularPrice > offer.price ? (
                  <Text style={styles.offerDiscount}>
                    -{Math.round((1 - offer.price / offer.regularPrice) * 100)}%
                    {" · "}
                    {formatPrice(offer.regularPrice, offer.currency)}
                  </Text>
                ) : null}
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.noPurchase}>
            Steam n’affiche pas de prix pour ce jeu dans la région française.
          </Text>
        )}
        {best ? (
          <Pressable
            accessibilityRole="button"
            onPress={handleOpenSteam}
            style={styles.buyButton}
          >
            <Text style={styles.buyButtonText}>Ouvrir la page Steam</Text>
          </Pressable>
        ) : null}
        {linkError ? <Text style={styles.errorText}>{linkError}</Text> : null}

        <View style={styles.sourceCard}>
          <Text style={styles.sourceTitle}>Prix réels, sans historique inventé</Text>
          <Text style={styles.sourceBody}>
            Ce tarif est chargé depuis la boutique Steam française. Il peut
            changer; les anciennes valeurs ne sont pas enregistrées.
          </Text>
        </View>

        <View style={styles.alertCard}>
          <View style={styles.alertHeader}>
            <View style={styles.alertIcon}>
              <Text style={styles.alertGlyph}>⌁</Text>
            </View>
            <View style={styles.alertCopy}>
              <Text style={styles.alertTitle}>Mon prix cible</Text>
              <Text style={styles.alertCaption}>
                Garde ce seuil dans ta liste locale.
              </Text>
            </View>
          </View>
          <View style={[styles.inputRow, !best && styles.disabledInputRow]}>
            <TextInput
              accessibilityLabel="Prix cible en euros"
              keyboardType="decimal-pad"
              onChangeText={(value) => {
                setTargetDraft({ gameId, value });
                setFormError(null);
                setSavedMessage(null);
              }}
              placeholder="Ex. 9,99"
              placeholderTextColor="#68748C"
              style={styles.priceInput}
              value={targetInput}
              editable={Boolean(best)}
            />
            <Text style={styles.euro}>{best?.currency ?? "EUR"}</Text>
            <Pressable
              accessibilityRole="button"
              disabled={!hydrated || !best}
              onPress={handleSaveTarget}
              style={[
                styles.saveButton,
                (!hydrated || !best) && styles.disabledButton,
              ]}
            >
              <Text style={styles.saveButtonText}>Enregistrer</Text>
            </Pressable>
          </View>
          {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
          {savedMessage ? (
            <Text style={styles.successText}>{savedMessage}</Text>
          ) : null}
          {currentAlert ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                clearPriceTarget(gameId);
                setTargetDraft({ gameId, value: "" });
                setSavedMessage("Seuil supprimé.");
              }}
              style={styles.clearButton}
            >
              <Text style={styles.clearText}>Supprimer ce seuil</Text>
            </Pressable>
          ) : null}
          <Text style={styles.alertFootnote}>
            Seuil conservé sur cet appareil et comparé au dernier prix Steam
            chargé. Les notifications ne sont pas activées.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 920,
    paddingHorizontal: 20,
    paddingTop: 9,
    paddingBottom: 44,
  },
  backLink: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    marginBottom: 13,
    paddingVertical: 5,
    paddingRight: 10,
  },
  backChevron: {
    color: COLORS.purple,
    fontSize: 28,
    lineHeight: 28,
    marginRight: 5,
  },
  backText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  cover: {
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 17,
  },
  coverImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },
  coverGlyph: {
    color: "#FFFFFF",
    fontSize: 108,
    fontWeight: "200",
    opacity: 0.92,
  },
  coverTop: {
    position: "absolute",
    top: 13,
    right: 13,
    left: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  demoStamp: {
    color: "#FFFFFF",
    backgroundColor: "#101827CC",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 9,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  discountBadge: {
    color: COLORS.green,
    backgroundColor: "#101827",
    borderRadius: 9,
    paddingVertical: 7,
    paddingHorizontal: 10,
    fontSize: 13,
    fontWeight: "900",
  },
  coverGenre: {
    position: "absolute",
    bottom: 13,
    left: 14,
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
    backgroundColor: "#101827B8",
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  gameHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headingCopy: {
    flex: 1,
  },
  title: {
    color: COLORS.text,
    fontSize: 30,
    fontWeight: "900",
    marginTop: 4,
  },
  titleWide: {
    fontSize: 40,
  },
  favoriteButton: {
    width: 45,
    height: 45,
    backgroundColor: COLORS.surfaceRaised,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  favoriteGlyph: {
    color: COLORS.text,
    fontSize: 25,
  },
  favoriteActive: {
    color: COLORS.red,
  },
  description: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 18,
  },
  bestPrice: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 17,
    backgroundColor: COLORS.purpleSoft,
    borderColor: "#51427D",
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 24,
  },
  bestLabel: {
    color: "#C5B8FF",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  bestValue: {
    color: COLORS.text,
    fontSize: 25,
    fontWeight: "900",
    marginTop: 3,
  },
  bestStore: {
    alignItems: "flex-end",
  },
  bestStoreName: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "800",
  },
  bestPlatform: {
    color: "#C5B8FF",
    fontSize: 10,
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "800",
  },
  demoText: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: "800",
  },
  offerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  storeMark: {
    height: 38,
    width: 38,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  storeMarkText: {
    color: COLORS.purple,
    fontSize: 15,
    fontWeight: "900",
  },
  offerInfo: {
    flex: 1,
    marginLeft: 10,
  },
  storeName: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: "700",
  },
  storePlatform: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 3,
  },
  offerPriceBlock: {
    alignItems: "flex-end",
  },
  offerPrice: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "900",
  },
  offerDiscount: {
    color: COLORS.green,
    fontSize: 9,
    marginTop: 3,
  },
  noPurchase: {
    color: "#68748C",
    fontSize: 10,
    lineHeight: 15,
    marginTop: 9,
    marginBottom: 20,
  },
  buyButton: {
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: COLORS.purple,
    paddingVertical: 13,
    marginBottom: 18,
  },
  buyButtonText: {
    color: "#160F2E",
    fontSize: 13,
    fontWeight: "900",
  },
  sourceCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 17,
    padding: 15,
    marginBottom: 19,
  },
  sourceTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: "800",
  },
  sourceBody: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
  },
  historyCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 17,
    padding: 15,
    marginBottom: 19,
  },
  historyCaption: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: -4,
  },
  chart: {
    height: 139,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 12,
  },
  chartColumn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  chartPrice: {
    color: "#93A0B7",
    fontSize: 8,
    marginBottom: 5,
  },
  chartBar: {
    width: 22,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundColor: COLORS.purple,
  },
  chartPeriod: {
    color: COLORS.muted,
    fontSize: 8,
    marginTop: 5,
  },
  alertCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 17,
    padding: 15,
  },
  alertHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  alertIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: COLORS.purpleSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  alertGlyph: {
    color: COLORS.purple,
    fontSize: 22,
  },
  alertCopy: {
    marginLeft: 10,
    flex: 1,
  },
  alertTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
  },
  alertCaption: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 3,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderColor: COLORS.border,
    borderWidth: 1,
    marginTop: 13,
    paddingHorizontal: 12,
  },
  disabledInputRow: {
    opacity: 0.55,
  },
  priceInput: {
    color: COLORS.text,
    flex: 1,
    fontSize: 14,
    paddingVertical: 12,
  },
  euro: {
    color: COLORS.muted,
    fontSize: 13,
    marginRight: 8,
  },
  saveButton: {
    backgroundColor: COLORS.purple,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  disabledButton: {
    opacity: 0.45,
  },
  saveButtonText: {
    color: "#160F2E",
    fontSize: 10,
    fontWeight: "900",
  },
  errorText: {
    color: COLORS.red,
    fontSize: 11,
    marginTop: 8,
  },
  successText: {
    color: COLORS.green,
    fontSize: 11,
    marginTop: 8,
  },
  clearButton: {
    alignSelf: "flex-start",
    paddingVertical: 8,
  },
  clearText: {
    color: COLORS.red,
    fontSize: 11,
    fontWeight: "700",
  },
  alertFootnote: {
    color: "#68748C",
    fontSize: 9,
    lineHeight: 14,
    marginTop: 9,
  },
  notFound: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  notFoundTitle: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 15,
  },
  loadError: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: COLORS.purple,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  backButtonText: {
    color: "#160F2E",
    fontWeight: "900",
  },
});
