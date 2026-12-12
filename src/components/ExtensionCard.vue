<script setup lang="ts">
import { Maximize2, Star } from "lucide-vue-next";
import { computed } from "vue";
import InlineCodeText from "@/components/InlineCodeText.vue";
import type { Extension } from "@/data/schema";

const props = defineProps<{
  extension: Extension;
  index: number;
  activeTag: string;
  activeAuthor: string;
}>();

const emit = defineEmits<{
  selectTag: [tag: string];
  selectAuthor: [author: string];
  openDetails: [extension: Extension];
}>();

const thumbnailSrc = computed(
  () => `${import.meta.env.BASE_URL}thumbnails/${props.extension.thumbnailFile}`,
);
</script>

<template>
  <article
    :class="[
      'group flex flex-col overflow-hidden rounded-[4px] border border-border/80 bg-card text-card-foreground shadow-[0_2px_5px_rgba(0,0,0,0.08),0_2px_10px_rgba(0,0,0,0.05)] transition-shadow duration-200 hover:shadow-[0_6px_16px_rgba(0,0,0,0.12)]',
      props.index >= 8 ? 'card-deferred' : '',
    ]"
  >
    <!-- 350x300 (7:6) Plot Thumbnail Canvas -->
    <a
      :href="extension.url"
      target="_blank"
      rel="noopener noreferrer"
      class="relative flex aspect-[7/6] w-full items-center justify-center overflow-hidden bg-white p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <img
        :src="thumbnailSrc"
        :alt="`${extension.name} example plot`"
        width="350"
        height="300"
        decoding="async"
        :loading="props.index >= 6 ? 'lazy' : undefined"
        :fetchpriority="props.index < 2 ? 'high' : undefined"
        class="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </a>

    <!-- Signature #f9f9f9 Card Content Area -->
    <div class="relative flex flex-1 flex-col bg-card-body p-4">
      <!-- Title + Classic Split GitHub Star Badge -->
      <div class="mb-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 pr-6">
        <a
          :href="extension.url"
          target="_blank"
          rel="noopener noreferrer"
          class="text-2xl font-normal leading-7 text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {{ extension.name }}
        </a>

        <span
          class="inline-flex items-stretch overflow-hidden rounded-[3px] border border-border bg-background text-xs font-semibold leading-none shadow-2xs"
        >
          <a
            :href="extension.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-1 bg-secondary/80 px-2 py-1 text-foreground transition-colors hover:bg-secondary"
            :title="`Star ${extension.ghuser}/${extension.ghrepo} on GitHub`"
          >
            <Star class="size-3.5 fill-current" aria-hidden="true" />
            <span>Star</span>
          </a>
          <a
            :href="`${extension.githubUrl}/stargazers`"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center border-l border-border px-2 py-1 text-foreground transition-colors hover:text-primary"
            :aria-label="`${extension.stars.toLocaleString()} GitHub stars`"
          >
            {{ extension.stars.toLocaleString() }}
          </a>
        </span>
      </div>

      <!-- Short Description -->
      <p class="mb-3 line-clamp-3 text-base leading-relaxed text-muted-foreground">
        <InlineCodeText :text="extension.short" />
      </p>

      <!-- Signature Colored Square Bullet Metadata -->
      <div class="mt-auto space-y-1.5 pr-6 text-[15px] leading-snug">
        <p class="flex items-baseline gap-1.5">
          <span
            class="inline-block size-2 shrink-0 translate-y-[-1px] bg-[#ef5350] dark:bg-rose-400"
            aria-hidden="true"
          />
          <span class="shrink-0 text-[#e53935] dark:text-rose-400">author:</span>
          <button
            type="button"
            class="truncate border-b border-dotted border-foreground/60 text-left text-foreground transition-colors hover:border-primary hover:text-primary"
            :class="
              activeAuthor.toLowerCase() === extension.ghauthor.toLowerCase()
                ? 'font-semibold text-primary border-primary'
                : ''
            "
            :title="`Filter by author: ${extension.ghauthor}`"
            @click="emit('selectAuthor', extension.ghauthor)"
          >
            {{ extension.ghauthor }}
          </button>
        </p>

        <p v-if="extension.tags.length > 0" class="flex items-baseline gap-1.5">
          <span
            class="inline-block size-2 shrink-0 translate-y-[-1px] bg-[#4caf50] dark:bg-emerald-400"
            aria-hidden="true"
          />
          <span class="shrink-0 text-[#43a047] dark:text-emerald-400">tags:</span>
          <span class="line-clamp-2 text-foreground">
            <template v-for="(tag, idx) in extension.tags" :key="tag">
              <button
                type="button"
                class="border-b border-dotted border-foreground/60 transition-colors hover:border-primary hover:text-primary"
                :class="
                  activeTag.toLowerCase() === tag.toLowerCase()
                    ? 'font-semibold text-primary border-primary'
                    : ''
                "
                @click="emit('selectTag', tag)"
              >
                {{ tag }}
              </button>
              <template v-if="idx < extension.tags.length - 1">, </template>
            </template>
          </span>
        </p>
      </div>

      <!-- Expand Details Trigger -->
      <button
        type="button"
        class="absolute bottom-2.5 right-2.5 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-black/8 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-white/10"
        :aria-label="`Expand details for ${extension.name}`"
        title="Expand details"
        @click="emit('openDetails', extension)"
      >
        <Maximize2 class="size-4" aria-hidden="true" />
      </button>
    </div>
  </article>
</template>
