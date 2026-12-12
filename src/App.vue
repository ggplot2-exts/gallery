<script setup lang="ts">
import { extensions } from "virtual:extensions";
import { RotateCcw, SearchX } from "lucide-vue-next";
import { ref } from "vue";
import ExtensionCard from "@/components/ExtensionCard.vue";
import ExtensionDetailDialog from "@/components/ExtensionDetailDialog.vue";
import FilterBar from "@/components/FilterBar.vue";
import HeroBanner from "@/components/HeroBanner.vue";
import SiteFooter from "@/components/SiteFooter.vue";
import SiteHeader from "@/components/SiteHeader.vue";
import Button from "@/components/ui/Button.vue";
import { useGalleryFilters } from "@/composables/useGalleryFilters";
import type { Extension } from "@/data/schema";

const {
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
} = useGalleryFilters(extensions);

const selectedExtension = ref<Extension | null>(null);
</script>

<template>
  <div class="flex min-h-screen flex-col bg-background text-foreground">
    <SiteHeader />

    <main class="flex-1">
      <HeroBanner />

      <div class="space-y-6 pb-4">
        <FilterBar
          v-model:search="search"
          v-model:selected-tag="selectedTag"
          v-model:selected-author="selectedAuthor"
          v-model:cran-only="cranOnly"
          v-model:sort-by="sortBy"
          :tag-facets="tagFacets"
          :author-facets="authorFacets"
          :shown-count="filteredExtensions.length"
          :total-count="extensions.length"
          :has-active-filters="hasActiveFilters"
          @reset="resetFilters"
        />

        <!-- Single status announcement for screen readers on filter/sort changes -->
        <p role="status" class="sr-only">{{ statusAnnouncement }}</p>

        <div class="w-full px-4 sm:px-6 lg:px-8">
          <div v-if="filteredExtensions.length > 0" class="gallery-grid">
            <ExtensionCard
              v-for="(ext, idx) in filteredExtensions"
              :key="ext.name"
              :extension="ext"
              :index="idx"
              :active-tag="selectedTag"
              :active-author="selectedAuthor"
              @select-tag="toggleTag"
              @select-author="toggleAuthor"
              @open-details="selectedExtension = $event"
            />
          </div>

          <div
            v-else
            class="mx-auto flex max-w-2xl flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 px-6 py-16 text-center"
          >
            <SearchX class="size-10 text-muted-foreground/60" aria-hidden="true" />
            <h2 class="mt-4 text-base font-semibold text-foreground">
              No matching extensions found
            </h2>
            <p class="mt-1 max-w-md text-sm text-muted-foreground">
              Try broadening your search terms, clearing the tag or author filter, or disabling the
              CRAN-only toggle.
            </p>
            <Button variant="outline" class="mt-5" @click="resetFilters">
              <RotateCcw class="size-4" aria-hidden="true" />
              <span>Reset all filters</span>
            </Button>
          </div>
        </div>
      </div>
    </main>

    <SiteFooter />

    <ExtensionDetailDialog
      v-model="selectedExtension"
      @select-tag="toggleTag"
      @select-author="toggleAuthor"
    />
  </div>
</template>
