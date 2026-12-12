<script setup lang="ts">
import { Check, ChevronsUpDown, Search, X } from "lucide-vue-next";
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { computed, nextTick, ref, watch, type HTMLAttributes } from "vue";
import { cn } from "@/lib/utils";
import type { FacetOption } from "@/composables/useGalleryFilters";

const modelValue = defineModel<string>({ default: "" });

const props = defineProps<{
  options: FacetOption[];
  placeholder: string;
  searchPlaceholder: string;
  emptyLabel?: string;
  ariaLabel?: string;
  class?: HTMLAttributes["class"];
}>();

const open = ref(false);
const query = ref("");
const searchInputRef = ref<HTMLInputElement | null>(null);

const filteredOptions = computed(() => {
  const q = query.value.trim().toLowerCase();
  if (!q) return props.options;
  return props.options.filter((opt) => opt.label.toLowerCase().includes(q));
});

const selectedOption = computed(() =>
  props.options.find((opt) => opt.value.toLowerCase() === modelValue.value.toLowerCase()),
);

watch(open, async (isOpen) => {
  if (isOpen) {
    query.value = "";
    await nextTick();
    searchInputRef.value?.focus();
  }
});

function selectOption(value: string) {
  modelValue.value = modelValue.value.toLowerCase() === value.toLowerCase() ? "" : value;
  open.value = false;
}

function clearSelection() {
  modelValue.value = "";
  open.value = false;
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger
      type="button"
      :aria-label="props.ariaLabel ?? props.placeholder"
      :class="
        cn(
          'flex h-12 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3.5 py-2 text-lg shadow-xs transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          modelValue ? 'border-primary/50 text-foreground' : 'text-muted-foreground',
          props.class,
        )
      "
    >
      <span class="truncate">
        <template v-if="selectedOption">
          <span class="font-medium text-foreground">{{ selectedOption.label }}</span>
          <span class="ml-1 text-base text-muted-foreground">({{ selectedOption.count }})</span>
        </template>
        <template v-else>{{ props.placeholder }}</template>
      </span>
      <ChevronsUpDown class="size-4 shrink-0 opacity-60" aria-hidden="true" />
    </PopoverTrigger>

    <PopoverPortal>
      <PopoverContent
        align="start"
        :side-offset="4"
        class="z-50 w-72 overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-lg outline-none"
      >
        <div class="flex items-center border-b border-border px-2.5">
          <Search class="mr-2 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref="searchInputRef"
            v-model="query"
            type="text"
            :placeholder="props.searchPlaceholder"
            class="flex h-11 w-full bg-transparent text-lg outline-none placeholder:text-muted-foreground"
          />
          <button
            v-if="query"
            type="button"
            class="rounded p-0.5 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
            @click="query = ''"
          >
            <X class="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <div class="max-h-64 overflow-y-auto p-1">
          <button
            v-if="modelValue"
            type="button"
            class="mb-1 flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-xs font-medium text-primary hover:bg-accent"
            @click="clearSelection"
          >
            <span>Clear selection</span>
            <X class="size-3.5" aria-hidden="true" />
          </button>

          <p
            v-if="filteredOptions.length === 0"
            class="px-3 py-6 text-center text-xs text-muted-foreground"
          >
            {{ props.emptyLabel ?? "No matches found." }}
          </p>

          <button
            v-for="opt in filteredOptions"
            :key="opt.value"
            type="button"
            class="flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-left text-base transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:outline-none"
            :class="
              modelValue.toLowerCase() === opt.value.toLowerCase()
                ? 'bg-accent/70 font-medium text-foreground'
                : ''
            "
            @click="selectOption(opt.value)"
          >
            <span class="flex min-w-0 items-center gap-2">
              <Check
                class="size-3.5 shrink-0 text-primary transition-opacity"
                :class="
                  modelValue.toLowerCase() === opt.value.toLowerCase() ? 'opacity-100' : 'opacity-0'
                "
                aria-hidden="true"
              />
              <span class="truncate">{{ opt.label }}</span>
            </span>
            <span class="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {{ opt.count }}
            </span>
          </button>
        </div>
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
