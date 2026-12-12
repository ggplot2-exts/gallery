<script setup lang="ts">
import { AlertCircle, Check, Copy, ExternalLink, GitFork, Package, Star, User } from "@lucide/vue";
import { DialogDescription, DialogTitle } from "reka-ui";
import { computed, ref, watch } from "vue";
import GithubIcon from "@/components/GithubIcon.vue";
import InlineCodeText from "@/components/InlineCodeText.vue";
import Badge from "@/components/ui/Badge.vue";
import Button from "@/components/ui/Button.vue";
import Dialog from "@/components/ui/Dialog.vue";
import type { Extension } from "@/data/schema";

const extension = defineModel<Extension | null>({ default: null });

const emit = defineEmits<{
  selectTag: [tag: string];
  selectAuthor: [author: string];
}>();

const isOpen = computed({
  get: () => extension.value !== null,
  set: (val: boolean) => {
    if (!val) extension.value = null;
  },
});

const copiedKey = ref<string | null>(null);
let copyTimer: ReturnType<typeof setTimeout> | null = null;

watch(extension, () => {
  copiedKey.value = null;
});

const thumbnailSrc = computed(() =>
  extension.value ? `${import.meta.env.BASE_URL}thumbnails/${extension.value.thumbnailFile}` : "",
);

const installCommands = computed(() => {
  if (!extension.value) return [];
  const cmds: { key: string; label: string; code: string }[] = [];
  if (extension.value.cran) {
    cmds.push({
      key: "cran",
      label: "CRAN",
      code: `install.packages("${extension.value.name}")`,
    });
  }
  cmds.push({
    key: "github",
    label: "GitHub (pak)",
    code: `pak::pak("${extension.value.ghuser}/${extension.value.ghrepo}")`,
  });
  return cmds;
});

async function copyCommand(key: string, code: string) {
  try {
    await navigator.clipboard.writeText(code);
    copiedKey.value = key;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copiedKey.value = null;
    }, 1800);
  } catch {
    // Clipboard unavailable
  }
}

function handleTagClick(tag: string) {
  emit("selectTag", tag);
  extension.value = null;
}

function handleAuthorFilter(author: string) {
  emit("selectAuthor", author);
  extension.value = null;
}
</script>

<template>
  <Dialog v-model:open="isOpen">
    <template v-if="extension">
      <div class="space-y-5">
        <!-- Header -->
        <div class="space-y-1.5 pr-8">
          <div class="flex flex-wrap items-center gap-2">
            <DialogTitle class="text-2xl font-bold tracking-tight text-foreground">
              {{ extension.name }}
            </DialogTitle>
            <Badge v-if="extension.cran" variant="cran">
              <Package class="size-3" aria-hidden="true" />
              CRAN
            </Badge>
            <Badge v-else variant="secondary">GitHub only</Badge>
          </div>

          <DialogDescription
            class="flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-muted-foreground"
          >
            <span class="inline-flex items-center gap-1.5">
              <User class="size-3.5" aria-hidden="true" />
              <a
                :href="extension.authorUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
              >
                {{ extension.ghauthor }}
              </a>
            </span>
            <button
              type="button"
              class="text-xs text-primary underline-offset-4 hover:underline"
              @click="handleAuthorFilter(extension.ghauthor)"
            >
              Show all by author
            </button>
          </DialogDescription>
        </div>

        <!-- Thumbnail -->
        <div
          class="aspect-[7/6] w-full overflow-hidden rounded-lg border border-border bg-white p-3"
        >
          <img
            :src="thumbnailSrc"
            :alt="`${extension.name} example plot`"
            width="700"
            height="600"
            class="size-full object-contain"
          />
        </div>

        <!-- GitHub Stats Strip -->
        <div class="grid grid-cols-3 gap-2.5">
          <div class="rounded-lg border border-border bg-muted/40 px-3 py-2 text-center">
            <div
              class="flex items-center justify-center gap-1.5 text-sm font-semibold text-foreground"
            >
              <Star class="size-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
              {{ extension.stars.toLocaleString() }}
            </div>
            <div class="text-[11px] text-muted-foreground">Stars</div>
          </div>
          <div class="rounded-lg border border-border bg-muted/40 px-3 py-2 text-center">
            <div
              class="flex items-center justify-center gap-1.5 text-sm font-semibold text-foreground"
            >
              <GitFork class="size-3.5 text-muted-foreground" aria-hidden="true" />
              {{ extension.forks.toLocaleString() }}
            </div>
            <div class="text-[11px] text-muted-foreground">Forks</div>
          </div>
          <div class="rounded-lg border border-border bg-muted/40 px-3 py-2 text-center">
            <div
              class="flex items-center justify-center gap-1.5 text-sm font-semibold text-foreground"
            >
              <AlertCircle class="size-3.5 text-muted-foreground" aria-hidden="true" />
              {{ extension.openIssues.toLocaleString() }}
            </div>
            <div class="text-[11px] text-muted-foreground">Open issues</div>
          </div>
        </div>

        <!-- Full Description -->
        <div class="space-y-1.5">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Description
          </h3>
          <p class="whitespace-pre-line text-base leading-relaxed text-foreground/90">
            <InlineCodeText :text="extension.description || extension.short" />
          </p>
        </div>

        <!-- Install Snippets -->
        <div class="space-y-2">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Install in R
          </h3>
          <div class="space-y-2">
            <div
              v-for="cmd in installCommands"
              :key="cmd.key"
              class="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2"
            >
              <div class="min-w-0">
                <span
                  class="mr-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground"
                >
                  {{ cmd.label }}
                </span>
                <code class="block truncate font-mono text-sm text-foreground sm:inline">
                  {{ cmd.code }}
                </code>
              </div>
              <Button
                variant="ghost"
                size="sm"
                class="h-7 shrink-0 gap-1 px-2 text-xs"
                :aria-label="`Copy ${cmd.label} install command`"
                @click="copyCommand(cmd.key, cmd.code)"
              >
                <Check
                  v-if="copiedKey === cmd.key"
                  class="size-3.5 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <Copy v-else class="size-3.5" aria-hidden="true" />
                <span>{{ copiedKey === cmd.key ? "Copied" : "Copy" }}</span>
              </Button>
            </div>
          </div>
        </div>

        <!-- Tags -->
        <div v-if="extension.tags.length > 0" class="space-y-2">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tags</h3>
          <div class="flex flex-wrap gap-1.5">
            <Badge
              v-for="tag in extension.tags"
              :key="tag"
              as="button"
              variant="tag"
              @click="handleTagClick(tag)"
            >
              {{ tag }}
            </Badge>
          </div>
        </div>

        <!-- External Actions -->
        <div class="flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
          <Button as="a" :href="extension.url" target="_blank" rel="noopener noreferrer">
            <ExternalLink class="size-4" aria-hidden="true" />
            <span>Visit Website</span>
          </Button>
          <Button
            as="a"
            :href="extension.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            variant="outline"
          >
            <GithubIcon class="size-4" />
            <span>{{ extension.ghuser }}/{{ extension.ghrepo }}</span>
          </Button>
        </div>
      </div>
    </template>
  </Dialog>
</template>
