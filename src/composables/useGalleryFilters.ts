import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import type { Extension } from "@/data/schema";
import {
  buildAuthorFacets,
  buildTagFacets,
  filterAndSortExtensions,
  parseQueryParams,
  serializeQueryParams,
  type FacetOption,
  type FilterState,
  type SortOption,
} from "@/lib/filters";

export type { FacetOption, FilterState, SortOption };

const SORT_LABELS: Record<SortOption, string> = {
  stars: "GitHub stars",
  name: "name",
  author: "author",
  forks: "forks",
};

export function useGalleryFilters(allExtensions: readonly Extension[]) {
  const initial =
    typeof window !== "undefined"
      ? parseQueryParams(window.location.search)
      : { search: "", tag: "", author: "", cranOnly: false, sortBy: "stars" as SortOption };

  const search = ref(initial.search);
  const selectedTag = ref(initial.tag);
  const selectedAuthor = ref(initial.author);
  const cranOnly = ref(initial.cranOnly);
  const sortBy = ref<SortOption>(initial.sortBy);

  const tagFacets = computed(() => buildTagFacets(allExtensions));
  const authorFacets = computed(() => buildAuthorFacets(allExtensions));

  const filteredExtensions = computed(() =>
    filterAndSortExtensions(allExtensions, {
      search: search.value,
      tag: selectedTag.value,
      author: selectedAuthor.value,
      cranOnly: cranOnly.value,
      sortBy: sortBy.value,
    }),
  );

  const hasActiveFilters = computed(
    () =>
      Boolean(search.value.trim()) ||
      Boolean(selectedTag.value) ||
      Boolean(selectedAuthor.value) ||
      cranOnly.value,
  );

  const statusAnnouncement = computed(() => {
    const count = filteredExtensions.value.length;
    const noun = count === 1 ? "extension" : "extensions";
    return `Showing ${count} ${noun}, sorted by ${SORT_LABELS[sortBy.value]}`;
  });

  function resetFilters() {
    search.value = "";
    selectedTag.value = "";
    selectedAuthor.value = "";
    cranOnly.value = false;
  }

  function toggleTag(tag: string) {
    selectedTag.value = selectedTag.value.toLowerCase() === tag.toLowerCase() ? "" : tag;
  }

  function toggleAuthor(author: string) {
    selectedAuthor.value =
      selectedAuthor.value.toLowerCase() === author.toLowerCase() ? "" : author;
  }

  function syncUrl() {
    if (typeof window === "undefined") return;
    const nextSearch = serializeQueryParams({
      search: search.value,
      tag: selectedTag.value,
      author: selectedAuthor.value,
      cranOnly: cranOnly.value,
      sortBy: sortBy.value,
    });
    const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }

  watch([search, selectedTag, selectedAuthor, cranOnly, sortBy], syncUrl);

  function onPopState() {
    const parsed = parseQueryParams(window.location.search);
    search.value = parsed.search;
    selectedTag.value = parsed.tag;
    selectedAuthor.value = parsed.author;
    cranOnly.value = parsed.cranOnly;
    sortBy.value = parsed.sortBy;
  }

  onMounted(() => {
    window.addEventListener("popstate", onPopState);
  });

  onUnmounted(() => {
    window.removeEventListener("popstate", onPopState);
  });

  return {
    search,
    selectedTag,
    selectedAuthor,
    cranOnly,
    sortBy,
    tagFacets,
    authorFacets,
    filteredExtensions,
    hasActiveFilters,
    statusAnnouncement,
    resetFilters,
    toggleTag,
    toggleAuthor,
  };
}
