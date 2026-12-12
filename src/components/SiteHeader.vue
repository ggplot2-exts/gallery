<script setup lang="ts">
import { Github } from "lucide-vue-next";

const GITHUB_REPO_URL = "https://github.com/ggplot2-exts/gallery";
const PORTAL_URL = "https://exts.ggplot2.tidyverse.org";
</script>

<template>
  <header class="bg-nav-bg text-white shadow-sm">
    <nav
      aria-label="Primary navigation"
      class="flex h-12 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
    >
      <a
        :href="PORTAL_URL"
        class="rounded-md px-2 py-1 text-[15px] font-normal text-white/95 transition-colors hover:bg-black/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        exts.ggplot2.tidyverse.org
      </a>

      <a
        :href="GITHUB_REPO_URL"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex size-9 items-center justify-center rounded-md text-white/95 transition-colors hover:bg-black/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        aria-label="GitHub repository"
        title="GitHub repository"
      >
        <Github class="size-5" aria-hidden="true" />
      </a>
    </nav>
  </header>
</template>
