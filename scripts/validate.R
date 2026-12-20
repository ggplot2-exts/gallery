# Compare CRAN availability in github_meta.json against the live CRAN source index.

library(yaml)
library(jsonlite)
library(dplyr)

yml <- yaml.load_file("_config.yml")
meta <- fromJSON("github_meta.json", simplifyVector = FALSE)

pkg_names <- vapply(yml$widgets, function(x) x$name, FUN.VALUE = character(1L))
cran <- vapply(
  pkg_names,
  function(nm) {
    entry <- meta[[paste0(nm, "_stars")]]
    if (is.null(entry) || is.null(entry$cran)) NA else isTRUE(entry$cran)
  },
  FUN.VALUE = logical(1L)
)

d <- tibble(
  pkg_names,
  cran
)

cran_pkgs <- available.packages(
  repos = "https://cloud.r-project.org",
  type = "source"
)[, "Package", drop = TRUE]

# missing CRAN metadata in github_meta.json
d |>
  filter(is.na(cran))

# says CRAN: true, but not on CRAN
d |>
  filter(cran, !pkg_names %in% {{ cran_pkgs }})

# says CRAN: false, but on CRAN
d |>
  filter(!cran, pkg_names %in% {{ cran_pkgs }})
