import { Link } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Image,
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
  filterGames,
  formatPrice,
} from "@/domain/gameDeals";
import { fetchFeaturedDeals, searchSteamGames } from "@/services/steam";
import { useDealsState } from "@/state/DealsState";
import { Eyebrow, Screen, SectionTitle } from "@/ui/components";
import { COLORS } from "@/ui/theme";

function DealCard({
  game,
  isSaved,
  onToggleSaved,
  cardWidth,
  grid,
}: {
  game: GameDeal;
  isSaved: boolean;
  onToggleSaved: () => void;
  cardWidth: number;
  grid: boolean;
}) {
  const offer = bestOffer(game);
  const discount = discountPercent(game);
  const cardMainStyle = grid
    ? StyleSheet.flatten([styles.cardMain, styles.cardMainGrid])
    : styles.cardMain;

  return (
    <View
      style={[
        styles.gameCard,
        grid && styles.gameCardGrid,
        { width: cardWidth },
      ]}
    >
      <Link
        href={{ pathname: "/game/[id]", params: { id: game.id } }}
        asChild
      >
        <Pressable
          accessibilityRole="button"
          style={cardMainStyle}
        >
          <View
            style={[
              styles.artwork,
              grid && styles.artworkGrid,
              { backgroundColor: game.accent },
            ]}
          >
            {game.imageUrl ? (
              <Image
                accessibilityLabel={`Illustration de ${game.title}`}
                resizeMode="cover"
                source={{ uri: game.imageUrl }}
                style={styles.artworkImage}
              />
            ) : (
              <Text style={styles.artworkGlyph}>{game.artwork}</Text>
            )}
            {offer && discount > 0 ? (
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>-{discount}%</Text>
              </View>
            ) : null}
            <Text style={styles.liveStamp}>STEAM</Text>
          </View>
          <View style={[styles.cardInfo, grid && styles.cardInfoGrid]}>
            <View style={styles.titleRow}>
              <Text numberOfLines={1} style={styles.gameTitle}>
                {game.title}
              </Text>
            </View>
            <Text numberOfLines={1} style={styles.genre}>{game.genre}</Text>
            <Text style={styles.storeLine}>Steam · PC · France</Text>
            <View style={styles.priceRow}>
              {offer ? (
                <>
                  <Text style={styles.currentPrice}>
                    {formatPrice(offer.price, offer.currency)}
                  </Text>
                  {offer.regularPrice > offer.price ? (
                    <Text style={styles.regularPrice}>
                      {formatPrice(offer.regularPrice, offer.currency)}
                    </Text>
                  ) : null}
                </>
              ) : (
                <Text style={styles.storeLine}>Prix non disponible</Text>
              )}
            </View>
            <Text style={styles.cardLink}>Voir sur Steam  ›</Text>
          </View>
        </Pressable>
      </Link>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isSaved ? `Retirer ${game.title} de ma liste` : `Ajouter ${game.title} à ma liste`
        }
        onPress={onToggleSaved}
        style={styles.heartButton}
      >
        <Text style={[styles.heart, isSaved && styles.heartActive]}>
          {isSaved ? "♥" : "♡"}
        </Text>
      </Pressable>
    </View>
  );
}

export default function DealsScreen() {
  const { state, toggleSaved } = useDealsState();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"discount" | "price">("discount");
  const [games, setGames] = useState<GameDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const search = query.trim();
    if (search.length === 1) {
      return () => {
        active = false;
      };
    }

    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);
      const request = search ? searchSteamGames(search) : fetchFeaturedDeals();
      request
        .then((result) => {
          if (active) setGames(result);
        })
        .catch((cause: unknown) => {
          if (active) {
            setGames([]);
            setError(
              cause instanceof Error
                ? cause.message
                : "Impossible de charger les offres Steam.",
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, search ? 400 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, retry]);

  const visibleGames = useMemo(
    () => (query.trim().length === 1 ? [] : (
      filterGames(games, {
        query: "",
        platform: "Toutes",
        genre: "Tous",
        sort,
      })
    )),
    [games, query, sort],
  );
  const columns = width >= 1180 ? 3 : width >= 760 ? 2 : 1;
  const contentWidth = Math.min(width, 1240) - 44;
  const cardWidth = Math.max(0, (contentWidth - (columns - 1) * 16) / columns);
  const isWide = width >= 820;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <View style={styles.brandMark}>
            <Text style={styles.brandGlyph}>AG</Text>
          </View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandName}>AG</Text>
            <Text style={styles.brandSubtitle}>
              Alertes Gaming · Prix Steam France
            </Text>
          </View>
          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveBadgeText}>EN DIRECT</Text>
          </View>
        </View>

        <View style={[styles.heroPanel, isWide && styles.heroPanelWide]}>
          <View style={styles.hero}>
            <Eyebrow>LE RADAR À BONS PLANS · STEAM FRANCE</Eyebrow>
            <Text style={[styles.heroTitle, isWide && styles.heroTitleWide]}>
              Ton prochain jeu,{"\n"}au bon prix.
            </Text>
            <Text style={styles.heroText}>
              Les offres françaises du moment, sans prix inventés ni détour.
            </Text>
          </View>
          <View style={[styles.heroMetric, isWide && styles.heroMetricWide]}>
            <View style={styles.heroMetricTop}>
              <View style={styles.liveDot} />
              <Text style={styles.heroMetricEyebrow}>SOURCE CONNECTÉE</Text>
            </View>
            <Text style={styles.heroMetricTitle}>Steam France</Text>
            <Text style={styles.heroMetricDetail}>PC · EUR · Prix en direct</Text>
            <View style={styles.heroMetricRule} />
            <Text style={styles.heroMetricNote}>
              Le prix final est toujours vérifiable sur la boutique.
            </Text>
          </View>
        </View>

        <View style={styles.liveNotice}>
          <Text style={styles.noticeIcon}>ⓘ</Text>
          <Text style={styles.noticeText}>
            Source active : Steam France · EUR. Les autres boutiques et consoles
            ne sont pas encore couvertes.
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            accessibilityLabel="Rechercher un jeu"
            onChangeText={setQuery}
            placeholder="Rechercher un jeu Steam"
            placeholderTextColor={COLORS.muted}
            returnKeyType="search"
            style={styles.searchInput}
            value={query}
          />
          {query.length > 0 ? (
            <Pressable accessibilityLabel="Effacer la recherche" onPress={() => setQuery("")}>
              <Text style={styles.clearSearch}>×</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.dealsHeader}>
          <SectionTitle
            title={query.trim() ? "Résultats Steam" : "Offres en cours"}
            trailing={`${visibleGames.length} jeu${visibleGames.length === 1 ? "" : "x"}`}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => setSort((current) => current === "discount" ? "price" : "discount")}
            style={styles.sortButton}
          >
            <Text style={styles.sortText}>
              {sort === "discount" ? "Grosse remise ↓" : "Petit prix ↓"}
            </Text>
          </Pressable>
        </View>

        {query.trim().length === 1 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Continue ta recherche</Text>
            <Text style={styles.emptyText}>
              Saisis au moins deux caractères pour chercher dans Steam.
            </Text>
          </View>
        ) : loading ? (
          <Text style={styles.loadingText}>Chargement des prix Steam…</Text>
        ) : error ? (
          <View style={styles.errorState}>
            <Text style={styles.emptyTitle}>Steam est momentanément indisponible</Text>
            <Text style={styles.emptyText}>{error}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setRetry((current) => current + 1)}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Réessayer</Text>
            </Pressable>
          </View>
        ) : visibleGames.length ? (
          <View style={styles.gameGrid}>
            {visibleGames.map((game) => (
            <DealCard
              key={game.id}
              game={game}
              isSaved={state.savedGameIds.includes(game.id)}
              onToggleSaved={() => toggleSaved(game.id)}
              cardWidth={cardWidth}
              grid={columns > 1}
            />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyGlyph}>⌕</Text>
            <Text style={styles.emptyTitle}>
              {query.trim() ? "Aucun résultat Steam" : "Aucune offre en cours"}
            </Text>
            <Text style={styles.emptyText}>
              {query.trim()
                ? "Essaie un autre nom de jeu."
                : "Reviens plus tard ou recherche un jeu précis."}
            </Text>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Tarifs récupérés auprès de Steam France. Seul Steam est connecté pour
            le moment; aucun historique de prix n’est inventé.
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
    maxWidth: 1240,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 44,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 22,
  },
  brandMark: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: COLORS.purple,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: COLORS.purpleSoft,
  },
  brandGlyph: {
    color: "#160F2E",
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: -0.4,
  },
  brandCopy: {
    marginLeft: 11,
    flex: 1,
  },
  brandName: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 1.4,
  },
  brandSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 2,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#245A4B",
    backgroundColor: "#17382F",
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  liveDot: {
    height: 6,
    width: 6,
    borderRadius: 3,
    backgroundColor: COLORS.green,
    marginRight: 6,
  },
  liveBadgeText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  heroPanel: {
    borderRadius: 26,
    backgroundColor: "#151D31",
    borderWidth: 1,
    borderColor: "#30304B",
    padding: 22,
    marginBottom: 18,
    overflow: "hidden",
  },
  heroPanelWide: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 30,
  },
  hero: {
    marginBottom: 0,
    flex: 1,
    paddingRight: 12,
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 37,
    fontWeight: "900",
    letterSpacing: -1.2,
    lineHeight: 42,
    marginTop: 12,
  },
  heroTitleWide: {
    fontSize: 49,
    lineHeight: 54,
  },
  heroText: {
    color: "#C2CBD9",
    fontSize: 14,
    lineHeight: 22,
    maxWidth: 430,
    marginTop: 12,
  },
  heroMetric: {
    borderWidth: 1,
    borderColor: "#39435C",
    backgroundColor: "#0D1423",
    borderRadius: 18,
    padding: 16,
    marginTop: 20,
  },
  heroMetricWide: {
    width: 255,
    marginTop: 0,
    marginLeft: 26,
  },
  heroMetricTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  heroMetricEyebrow: {
    color: COLORS.green,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.9,
    marginLeft: 7,
  },
  heroMetricTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "900",
    marginTop: 12,
  },
  heroMetricDetail: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  heroMetricRule: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 13,
  },
  heroMetricNote: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 10,
  },
  liveNotice: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#172A2A",
    borderColor: "#245A4B",
    borderWidth: 1,
    padding: 11,
    marginBottom: 18,
  },
  noticeIcon: {
    color: COLORS.gold,
    fontSize: 16,
    marginRight: 9,
  },
  noticeText: {
    flex: 1,
    color: "#C9E9DF",
    fontSize: 11,
    lineHeight: 16,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
  },
  searchIcon: {
    color: COLORS.muted,
    fontSize: 24,
    marginRight: 9,
    transform: [{ rotate: "-15deg" }],
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
    paddingVertical: 12,
  },
  clearSearch: {
    color: COLORS.muted,
    fontSize: 24,
    paddingHorizontal: 4,
  },
  filterBlock: {
    marginBottom: 15,
  },
  filterLabel: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  dealsHeader: {
    marginTop: 8,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sortButton: {
    marginBottom: 12,
    paddingHorizontal: 11,
    paddingVertical: 7,
    backgroundColor: COLORS.surfaceRaised,
    borderRadius: 10,
  },
  sortText: {
    color: "#D2C9FF",
    fontSize: 11,
    fontWeight: "700",
  },
  gameCard: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 18,
    marginBottom: 14,
    overflow: "hidden",
  },
  gameCardGrid: {
    marginBottom: 0,
  },
  cardMain: {
    flexDirection: "row",
    minHeight: 142,
  },
  cardMainGrid: {
    flexDirection: "column",
  },
  artwork: {
    width: 112,
    minHeight: 142,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  artworkGrid: {
    width: "100%",
    height: 180,
    minHeight: 180,
  },
  artworkImage: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
  },
  artworkGlyph: {
    color: "#FFFFFF",
    fontSize: 58,
    fontWeight: "300",
    opacity: 0.9,
  },
  discountBadge: {
    position: "absolute",
    top: 10,
    left: 9,
    borderRadius: 8,
    backgroundColor: "#101827",
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  discountText: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: "900",
  },
  liveStamp: {
    position: "absolute",
    right: 7,
    bottom: 8,
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
    opacity: 0.9,
  },
  cardInfo: {
    flex: 1,
    paddingHorizontal: 13,
    paddingVertical: 13,
    justifyContent: "center",
  },
  cardInfoGrid: {
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  gameTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "800",
    flex: 1,
    marginRight: 6,
  },
  gameGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 16,
  },
  genre: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "700",
  },
  storeLine: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 7,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 8,
  },
  currentPrice: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: "900",
    marginRight: 7,
  },
  regularPrice: {
    color: "#68748C",
    textDecorationLine: "line-through",
    fontSize: 11,
  },
  cardLink: {
    color: COLORS.purple,
    fontSize: 11,
    fontWeight: "700",
    marginTop: 8,
  },
  heartButton: {
    position: "absolute",
    right: 8,
    top: 8,
    height: 34,
    width: 34,
    borderRadius: 17,
    backgroundColor: "#0B1020CC",
    alignItems: "center",
    justifyContent: "center",
  },
  heart: {
    color: COLORS.text,
    fontSize: 20,
  },
  heartActive: {
    color: COLORS.red,
  },
  loadingText: {
    color: COLORS.muted,
    textAlign: "center",
    padding: 30,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  errorState: {
    alignItems: "center",
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  retryButton: {
    marginTop: 16,
    borderRadius: 10,
    backgroundColor: COLORS.purple,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryText: {
    color: "#160F2E",
    fontSize: 12,
    fontWeight: "900",
  },
  emptyGlyph: {
    color: COLORS.purple,
    fontSize: 40,
    marginBottom: 8,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: "800",
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 6,
  },
  footer: {
    paddingTop: 10,
    paddingBottom: 6,
  },
  footerText: {
    color: "#68748C",
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
  },
});
