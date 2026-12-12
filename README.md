# ggplot2 extensions gallery

This repository serves the [ggplot2 extensions gallery](https://exts.ggplot2.tidyverse.org/gallery/).

## Adding a ggplot2 extension

If you are a ggplot2 extension developer, you can add your extension by doing the following:

1. [Fork](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo) this repository.
2. Create a PNG thumbnail of an interesting plot from your extension that looks good on a retina screen at 350×300 pixels (700×600 recommended) and place this file in the `images/` directory of this repository.
3. Add an entry for your extension in `_config.yml` under `widgets:` with the metadata for your extension (copy another entry and modify). See below for guidance on the metadata.
4. Push your changes and [create a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request). Pull requests are automatically validated in CI, and maintainers may discuss quality and consistency before merging.

### Metadata requirements

- `name`: the actual name of the R package (required)
- `thumbnail`: location of the thumbnail (required, standard is `images/ghuser-ghrepo.png`)
- `url`: URL to the desired landing page for the extension (homepage, vignette, or GitHub page as fallback)
- `ghuser`: the GitHub user/org where the repository resides (required)
- `ghrepo`: the GitHub repository name (required)
- `tags`: comma-separated list of tags that describe the extension
- `cran`: `true` if the package is on CRAN, else `false` (live CRAN availability is also refreshed daily via `github_meta.json`)
- `ghauthor`: the GitHub handle for the primary author of the extension
- `short`: a short (preferably one-sentence) description displayed on the gallery card
- `description`: a longer-form description displayed in the extension detail modal

## Local development

The gallery is built with **Vite+ (`vp` / `pnpm`)**, **Vue 3**, **TypeScript**, **Tailwind CSS v4**, and **shadcn-vue** (Reka UI).

```bash
# Install dependencies (uses pnpm via Vite+)
vp install

# Start local dev server (available at http://localhost:5173/gallery/)
vp run dev

# Validate _config.yml and thumbnails
vp run validate

# Run formatting, linting, and type checks
vp check

# Run unit tests
vp test

# Build for production
vp run build

# Preview production build
vp preview
```

## Deployment

GitHub Pages is deployed automatically via `.github/workflows/deploy.yml` (configure repository Settings → Pages → Source: **GitHub Actions**). GitHub stars, forks, issues, and CRAN availability are refreshed daily by `.github/workflows/update_github_meta.yaml`.
