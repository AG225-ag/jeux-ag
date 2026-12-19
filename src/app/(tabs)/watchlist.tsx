import { Link } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { GameDeal } from "@/data/games";
import {
  bestOffer,
  formatPrice,
  isTargetPriceReached,
} from "@/domain/gameDeals";
import { fetchSteamGame } from "@/services/steam";
import { useDealsState } from "@/state/DealsState";
import { Eyebrow, Screen, SectionTitle } from "@/ui/components";
import { COLORS } from "@/ui/theme";

function SavedCard({
  game,
  targetPrice,
  onRemove,
  cardWidth,
}: {
  game: GameDeal;
  targetPrice?: number;
  onRemove: () => void;
  cardWidth: number;
}) {
  const offer = bestOffer(game);
  const targetReached =
    targetPrice !== undefined && isTargetPriceReached(game, targetPrice);

  return (
    <View style={[styles.savedCard, { width: cardWidth }]}>
      <Link href={{ pathname: "/game/[id]", params: { id: game.id } }} asChild>
        <Pressable accessibilityRole="button" style={styles.savedMain}>
          <View style={[styles.gameMark, { backgroundColor: game.accent }]}>
            {game.imageUrl ? (
              <Image
                accessibilityLabel={`Illustration de ${game.title}`}
                resizeMode="cover"
                source={{ uri: game.imageUrl }}
                style={styles.gameImage}
              />
            ) : (
              <Text style={styles.gameGlyph}>{game.artwork}</Text>
            )}
          </View>
          <View style={styles.savedInfo}>
            <Text numberOfLines={1} style={styles.gameTitle}>
              {game.title}
            </Text>
            <Text style={styles.offerLine}>
              {offer
                ? `${formatPrice(offer.price, offer.currency)} · ${offer.store}`
                : game.isFree
                  ? "Gratuit · Steam"
                  : "Prix indisponible sur Steam"}
            </Text>
            {targetPrice !== undefined ? (
              <View
                style={[
                  styles.targetBadge,
                  targetReached && styles.targetReached,
                ]}
              >
                <Text
                  style={[
                    styles.targetText,
                    targetReached && styles.targetReachedText,
                  ]}
                >
                  {targetReached ? "SEUIL ATTEINT · STEAM" : "PRIX CIBLE"}
                  {" · "}
                  {formatPrice(targetPrice, offer?.currency ?? "EUR")}
                </Text>
              </View>
            ) : (
              <Text style={styles.noTarget}>Aucun seuil défini</Text>
            )}
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      </Link>
      <View style={styles.savedFooter}>
        <Text style={styles.demoNote}>
          Prix chargé depuis Steam France
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Retirer ${game.title} de ma liste`}
          hitSlop={8}
          onPress={onRemove}
        >
          <Text style={styles.removeText}>Retirer</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function WatchlistScreen() {
  const { state, hydrated, toggleSaved } = useDealsState();
  const { width } = useWindowDimensions();
  const [savedGames, setSavedGames] = useState<GameDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const columns = width >= 960 ? 2 : 1;
  const contentWidth = Math.min(width, 1000) - 44;
  const cardWidth = Math.max(0, (contentWidth - (columns - 1) * 16) / columns);

  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);
      Promise.all(state.savedGameIds.map((id) => fetchSteamGame(id)))
        .then((games) => {
          if (active) {
            setSavedGames(games.filter((game): game is GameDeal => game !== null));
          }
        })
        .catch((cause: unknown) => {
          if (active) {
            setError(
              cause instanceof Error
                ? cause.message
                : "Impossible de charger les prix des favoris.",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [hydrated, state.savedGameIds]);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Eyebrow>TON ESPACE GAMING</Eyebrow>
        <Text style={styles.title}>Ma liste</Text>
        <Text style={styles.subtitle}>
          Garde tes jeux favoris et leurs prix cibles au même endroit.
        </Text>

        <View style={styles.summary}>
          <View style={styles.summaryIcon}>
            <Text style={styles.summaryGlyph}>♡</Text>
          </View>
          <View style={styles.summaryCopy}>
            <Text style={styles.summaryTitle}>
              {savedGames.length} jeu
              {savedGames.length === 1 ? "" : "x"} sauvegardé
              {savedGames.length === 1 ? "" : "s"}
            </Text>
            <Text style={styles.summaryCaption}>
              Tes favoris restent sur cet appareil; prix Steam France.
            </Text>
          </View>
        </View>

        <View style={styles.listHeading}>
          <SectionTitle title="À surveiller" trailing="Steam France" />
        </View>

        {!hydrated || loading ? (
          <Text style={styles.loading}>Chargement des prix actuels…</Text>
        ) : error ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Steam est momentanément indisponible</Text>
            <Text style={styles.emptyText}>{error}</Text>
          </View>
        ) : savedGames.length ? (
          <View style={styles.savedGrid}>
            {savedGames.map((game) => (
              <SavedCard
                key={game.id}
                game={game}
                targetPrice={
                  state.priceAlerts.find((alert) => alert.gameId === game.id)
                    ?.targetPrice
                }
                onRemove={() => toggleSaved(game.id)}
                cardWidth={cardWidth}
              />
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>♡</Text>
            <Text style={styles.emptyTitle}>Ta liste est vide</Text>
            <Text style={styles.emptyText}>
              Ajoute un jeu avec le cœur pour le retrouver ici et lui définir un
              prix cible.
            </Text>
            <Link href="/" asChild>
              <Pressable style={styles.exploreButton}>
                <Text style={styles.exploreText}>Explorer les promos</Text>
              </Pressable>
            </Link>
          </View>
        )}

        <View style={styles.footnote}>
          <Text style={styles.footnoteText}>
            Les seuils sont conservés localement et comparés au dernier prix
            Steam chargé. Les notifications ne sont pas activées.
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
    maxWidth: 1000,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 44,
  },
  title: {
    color: COLORS.text,
    fontSize: 32,
    fontWeight: "900",
    marginTop: 6,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
    marginBottom: 20,
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceRaised,
    borderRadius: 16,
    padding: 15,
    marginBottom: 27,
  },
  summaryIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.purpleSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryGlyph: {
    color: COLORS.purple,
    fontSize: 23,
  },
  summaryCopy: {
    marginLeft: 12,
    flex: 1,
  },
  summaryTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "800",
  },
  summaryCaption: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  listHeading: {
    marginBottom: 3,
  },
  savedCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    marginBottom: 12,
  },
  savedGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 16,
  },
  savedMain: {
    flexDirection: "row",
    alignItems: "center",
  },
  gameMark: {
    height: 53,
    width: 53,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  gameImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },
  gameGlyph: {
    color: "#FFFFFF",
    fontSize: 28,
  },
  savedInfo: {
    flex: 1,
    marginLeft: 12,
  },
  gameTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: "800",
  },
  offerLine: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  targetBadge: {
    alignSelf: "flex-start",
    marginTop: 7,
    backgroundColor: "#292419",
    borderRadius: 7,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  targetReached: {
    backgroundColor: "#17382F",
  },
  targetText: {
    color: COLORS.gold,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  targetReachedText: {
    color: COLORS.green,
  },
  noTarget: {
    color: COLORS.purple,
    fontSize: 10,
    marginTop: 6,
  },
  chevron: {
    color: COLORS.muted,
    fontSize: 24,
    paddingLeft: 7,
  },
  savedFooter: {
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    marginTop: 12,
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  demoNote: {
    color: "#768198",
    fontSize: 9,
    flex: 1,
    marginRight: 8,
  },
  removeText: {
    color: COLORS.red,
    fontSize: 11,
    fontWeight: "700",
  },
  empty: {
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderColor: COLORS.border,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 30,
  },
  emptyIcon: {
    color: COLORS.purple,
    fontSize: 43,
    marginBottom: 9,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "800",
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 7,
  },
  exploreButton: {
    borderRadius: 12,
    backgroundColor: COLORS.purple,
    paddingHorizontal: 17,
    paddingVertical: 11,
    marginTop: 18,
  },
  exploreText: {
    color: "#160F2E",
    fontSize: 12,
    fontWeight: "900",
  },
  loading: {
    color: COLORS.muted,
    textAlign: "center",
    padding: 30,
  },
  footnote: {
    paddingTop: 14,
  },
  footnoteText: {
    color: "#68748C",
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
  },
});
