import { Link } from "expo-router";
import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { DEMO_GAMES, GENRES, PLATFORMS, GameDeal } from "@/data/games";
import {
  bestOffer,
  discountPercent,
  filterGames,
  formatPrice,
} from "@/domain/gameDeals";
import { useDealsState } from "@/state/DealsState";
import { Chip, Eyebrow, Screen, SectionTitle } from "@/ui/components";
import { COLORS } from "@/ui/theme";

const PLATFORM_FILTERS = ["Toutes", ...PLATFORMS];
const GENRE_FILTERS = ["Tous", ...GENRES];

function DealCard({
  game,
  isSaved,
  onToggleSaved,
}: {
  game: GameDeal;
  isSaved: boolean;
  onToggleSaved: () => void;
}) {
  const offer = bestOffer(game);
  const discount = discountPercent(game);

  return (
    <View style={styles.gameCard}>
      <Link
        href={{ pathname: "/game/[id]", params: { id: game.id } }}
        asChild
      >
        <Pressable accessibilityRole="button" style={styles.cardMain}>
          <View style={[styles.artwork, { backgroundColor: game.accent }]}>
            <Text style={styles.artworkGlyph}>{game.artwork}</Text>
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>-{discount}%</Text>
            </View>
            <Text style={styles.demoStamp}>DÉMO</Text>
          </View>
          <View style={styles.cardInfo}>
            <View style={styles.titleRow}>
              <Text numberOfLines={1} style={styles.gameTitle}>
                {game.title}
              </Text>
              <Text style={styles.genre}>{game.genre}</Text>
            </View>
            <Text style={styles.storeLine}>
              Dès {offer.store} · {offer.platform}
            </Text>
            <View style={styles.priceRow}>
              <Text style={styles.currentPrice}>{formatPrice(offer.price)}</Text>
              <Text style={styles.regularPrice}>
                {formatPrice(offer.regularPrice)}
              </Text>
            </View>
            <Text style={styles.cardLink}>Comparer les offres  ›</Text>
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
  const {
    state,
    hydrated,
    toggleSaved,
    setPlatformFilter,
    setGenreFilter,
  } = useDealsState();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"discount" | "price">("discount");

  const games = useMemo(
    () =>
      filterGames(DEMO_GAMES, {
        query,
        platform: state.platformFilter,
        genre: state.genreFilter,
        sort,
      }),
    [query, sort, state.genreFilter, state.platformFilter],
  );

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
              Alertes Gaming · Le jeu au meilleur prix
            </Text>
          </View>
          <View style={styles.demoBadge}>
            <View style={styles.demoDot} />
            <Text style={styles.demoBadgeText}>DÉMO</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Eyebrow>LE BON JEU, AU BON PRIX</Eyebrow>
          <Text style={styles.heroTitle}>
            Tes prochains{"\n"}jeux, moins chers.
          </Text>
          <Text style={styles.heroText}>
            Compare les offres et garde un œil sur les jeux qui te tentent.
          </Text>
        </View>

        <View style={styles.demoNotice}>
          <Text style={styles.noticeIcon}>ⓘ</Text>
          <Text style={styles.noticeText}>
            Catalogue de démonstration : tarifs fictifs, aucune offre en temps réel.
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            accessibilityLabel="Rechercher un jeu"
            onChangeText={setQuery}
            placeholder="Rechercher un jeu ou un genre"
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

        <View style={styles.filterBlock}>
          <Text style={styles.filterLabel}>Plateforme</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {PLATFORM_FILTERS.map((platform) => (
              <Chip
                key={platform}
                onPress={() => setPlatformFilter(platform)}
                selected={state.platformFilter === platform}
              >
                {platform}
              </Chip>
            ))}
          </ScrollView>
        </View>

        <View style={styles.filterBlock}>
          <Text style={styles.filterLabel}>Genre</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {GENRE_FILTERS.map((genre) => (
              <Chip
                key={genre}
                onPress={() => setGenreFilter(genre)}
                selected={state.genreFilter === genre}
              >
                {genre}
              </Chip>
            ))}
          </ScrollView>
        </View>

        <View style={styles.dealsHeader}>
          <SectionTitle
            title="À saisir"
            trailing={`${games.length} jeu${games.length === 1 ? "" : "x"}`}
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

        {!hydrated ? (
          <Text style={styles.loadingText}>Chargement de ta liste…</Text>
        ) : games.length ? (
          games.map((game) => (
            <DealCard
              key={game.id}
              game={game}
              isSaved={state.savedGameIds.includes(game.id)}
              onToggleSaved={() => toggleSaved(game.id)}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyGlyph}>⌕</Text>
            <Text style={styles.emptyTitle}>Aucun jeu trouvé</Text>
            <Text style={styles.emptyText}>
              Essaie un autre mot-clé ou enlève un filtre.
            </Text>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Les boutiques et prix affichés servent uniquement à illustrer l’expérience.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 28,
  },
  brandMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.purple,
    alignItems: "center",
    justifyContent: "center",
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
  demoBadge: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#66532E",
    backgroundColor: "#292419",
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 10,
  },
  demoDot: {
    height: 6,
    width: 6,
    borderRadius: 3,
    backgroundColor: COLORS.gold,
    marginRight: 6,
  },
  demoBadgeText: {
    color: COLORS.gold,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  hero: {
    marginBottom: 20,
  },
  heroTitle: {
    color: COLORS.text,
    fontSize: 36,
    fontWeight: "900",
    letterSpacing: -0.9,
    lineHeight: 41,
    marginTop: 9,
  },
  heroText: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 310,
    marginTop: 10,
  },
  demoNotice: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "#292419",
    borderColor: "#66532E",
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
    color: "#E8D6AB",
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
    marginBottom: 6,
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
  cardMain: {
    flexDirection: "row",
    minHeight: 142,
  },
  artwork: {
    width: 112,
    minHeight: 142,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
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
  demoStamp: {
    position: "absolute",
    right: 7,
    bottom: 8,
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
    opacity: 0.8,
  },
  cardInfo: {
    flex: 1,
    paddingHorizontal: 13,
    paddingVertical: 13,
    justifyContent: "center",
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
