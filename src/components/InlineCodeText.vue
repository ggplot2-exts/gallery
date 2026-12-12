<script setup lang="ts">
import { computed } from "vue";
import { tokenizeInlineCode } from "@/lib/utils";

const props = defineProps<{
  text: string;
}>();

const tokens = computed(() => tokenizeInlineCode(props.text));
</script>

<template>
  <template v-for="(token, idx) in tokens" :key="idx">
    <code
      v-if="token.type === 'code'"
      class="rounded bg-muted px-1 py-0.5 font-mono text-[0.875em] text-foreground"
      >{{ token.value }}</code
    >
    <template v-else>{{ token.value }}</template>
  </template>
</template>
