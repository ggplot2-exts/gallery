<script setup lang="ts">
import { Check, ChevronDown } from "lucide-vue-next";
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

const modelValue = defineModel<string>({ required: true });

const props = defineProps<{
  options: SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <SelectRoot v-model="modelValue">
    <SelectTrigger
      :aria-label="props.ariaLabel"
      :class="
        cn(
          'flex h-12 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3.5 py-2 text-lg shadow-xs transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
          props.class,
        )
      "
    >
      <SelectValue :placeholder="props.placeholder" class="truncate" />
      <ChevronDown class="size-5 shrink-0 opacity-60" aria-hidden="true" />
    </SelectTrigger>

    <SelectPortal>
      <SelectContent
        position="popper"
        :side-offset="4"
        class="z-50 min-w-[var(--reka-select-trigger-width)] overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-lg"
      >
        <SelectViewport class="p-1">
          <SelectItem
            v-for="option in props.options"
            :key="option.value"
            :value="option.value"
            class="relative flex w-full cursor-pointer select-none items-center rounded-sm py-2 pl-9 pr-3 text-lg outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
          >
            <span class="absolute left-2 flex size-3.5 items-center justify-center">
              <SelectItemIndicator>
                <Check class="size-3.5 text-primary" aria-hidden="true" />
              </SelectItemIndicator>
            </span>
            <SelectItemText>{{ option.label }}</SelectItemText>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>
