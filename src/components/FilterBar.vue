<script setup lang="ts">
import { RotateCcw, Search, X } from "lucide-vue-next";
import { onMounted, onUnmounted, ref } from "vue";
import Badge from "@/components/ui/Badge.vue";
import Button from "@/components/ui/Button.vue";
import ComboboxPopover from "@/components/ui/ComboboxPopover.vue";
import Input from "@/components/ui/Input.vue";
import Select, { type SelectOption } from "@/components/ui/Select.vue";
import Switch from "@/components/ui/Switch.vue";
import type { FacetOption, SortOption } from "@/composables/useGalleryFilters";

const search = defineModel<string>("search", { required: true });
const selectedTag = defineModel<string>("selectedTag", { required: true });
const selectedAuthor = defineModel<string>("selectedAuthor", { required: true });
const cranOnly = defineModel<boolean>("cranOnly", { required: true });
const sortBy = defineModel<SortOption>("sortBy", { required: true });

defineProps<{
  tagFacets: FacetOption[];
  authorFacets: FacetOption[];
  shownCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
}>();

const emit = defineEmits<{
  reset: [];
}>();

const sortOptions: SelectOption[] = [
  { value: "stars", label: "GitHub stars" },
  { value: "name", label: "Name" },
  { value: "author", label: "Author" },
  { value: "forks", label: "Forks" },
];

const searchRef = ref<InstanceType<typeof Input> | null>(null);

function handleKeydown(e: KeyboardEvent) {
  if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
  const target = e.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
  ) {
    return;
  }
  e.preventDefault();
  searchRef.value?.focus();
}

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
});
</script>

<template>
  <section aria-label="Gallery filters and sorting" class="w-full px-4 sm:px-6 lg:px-8">
    <!-- Original column rhythm: Sort -> Text Filter -> Author Filter -> Tag Filter -> CRAN Only -->
    <div class="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-12">
      <!-- Sort -->
      <div class="space-y-1.5 lg:col-span-2">
        <span class="block text-base font-medium text-muted-foreground">Sort</span>
        <Select v-model="sortBy" :options="sortOptions" aria-label="Sort extensions" />
      </div>

      <!-- Text Filter -->
      <div class="space-y-1.5 lg:col-span-3">
        <label for="text-filter-input" class="block text-base font-medium text-muted-foreground">
          Text Filter
        </label>
        <div class="relative">
          <Search
            class="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="text-filter-input"
            ref="searchRef"
            v-model="search"
            type="search"
            placeholder="name, author, description"
            class="pl-10 pr-12"
          />
          <div class="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center">
            <button
              v-if="search"
              type="button"
              class="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
              aria-label="Clear search text"
              @click="search = ''"
            >
              <X class="size-4" aria-hidden="true" />
            </button>
            <kbd
              v-else
              class="hidden rounded border border-border bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground sm:inline-block"
            >
              /
            </kbd>
          </div>
        </div>
      </div>

      <!-- Author Filter -->
      <div class="space-y-1.5 lg:col-span-3">
        <span class="block text-base font-medium text-muted-foreground">Author Filter</span>
        <ComboboxPopover
          v-model="selectedAuthor"
          :options="authorFacets"
          :placeholder="`All authors (${authorFacets.length})`"
          search-placeholder="Search authors..."
          empty-label="No matching authors."
          aria-label="Filter by author"
        />
      </div>

      <!-- Tag Filter -->
      <div class="space-y-1.5 lg:col-span-3">
        <span class="block text-base font-medium text-muted-foreground">Tag Filter</span>
        <ComboboxPopover
          v-model="selectedTag"
          :options="tagFacets"
          :placeholder="`All tags (${tagFacets.length})`"
          search-placeholder="Search tags..."
          empty-label="No matching tags."
          aria-label="Filter by tag"
        />
      </div>

      <!-- CRAN Only -->
      <div
        class="flex items-center justify-between gap-2 pb-2.5 lg:col-span-1 lg:flex-col lg:items-center lg:justify-end lg:gap-2.5"
      >
        <label
          for="cran-only-switch"
          class="cursor-pointer select-none whitespace-nowrap text-base font-medium text-muted-foreground"
          title="Show/hide extensions not yet on CRAN"
        >
          CRAN Only
        </label>
        <Switch
          id="cran-only-switch"
          v-model="cranOnly"
          aria-label="Show only extensions on CRAN"
        />
      </div>
    </div>

    <!-- Showing X of N + Active Filter Chips -->
    <div
      class="mt-5 flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3 text-base text-muted-foreground"
    >
      <div class="flex flex-wrap items-center gap-2">
        <span>
          Showing <span class="font-semibold text-foreground">{{ shownCount }}</span> of
          {{ totalCount }}
        </span>

        <template v-if="hasActiveFilters">
          <span class="text-border" aria-hidden="true">·</span>

          <Badge
            v-if="search.trim()"
            as="button"
            variant="secondary"
            class="gap-1 pr-1.5"
            @click="search = ''"
          >
            <span>"{{ search.trim() }}"</span>
            <X class="size-3" aria-hidden="true" />
          </Badge>

          <Badge
            v-if="selectedAuthor"
            as="button"
            variant="secondary"
            class="gap-1 pr-1.5"
            @click="selectedAuthor = ''"
          >
            <span>author: {{ selectedAuthor }}</span>
            <X class="size-3" aria-hidden="true" />
          </Badge>

          <Badge
            v-if="selectedTag"
            as="button"
            variant="secondary"
            class="gap-1 pr-1.5"
            @click="selectedTag = ''"
          >
            <span>tag: {{ selectedTag }}</span>
            <X class="size-3" aria-hidden="true" />
          </Badge>

          <Badge
            v-if="cranOnly"
            as="button"
            variant="cran"
            class="gap-1 pr-1.5"
            @click="cranOnly = false"
          >
            <span>CRAN only</span>
            <X class="size-3" aria-hidden="true" />
          </Badge>
        </template>
      </div>

      <Button
        v-if="hasActiveFilters"
        variant="ghost"
        size="sm"
        class="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
        @click="emit('reset')"
      >
        <RotateCcw class="size-3" aria-hidden="true" />
        <span>Reset</span>
      </Button>
    </div>
  </section>
</template>
