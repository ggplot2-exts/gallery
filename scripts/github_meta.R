# install.packages(c("yaml", "jsonlite", "rlang", "gh"))
# set environment variable GITHUB_PAT

suppressMessages(library(yaml))
suppressMessages(library(jsonlite))
suppressMessages(library(gh))

`%||%` <- rlang::`%||%`

message("* setting up context")

message("* loading yaml")
yml <- yaml.load_file("_config.yml")
widgets <- yml$widgets

# use only packages on GitHub
idx <- vapply(widgets, function(x) !is.null(x$ghuser), FUN.VALUE = logical(1))
widgets <- widgets[idx]

message("* fetching CRAN package index")
available_pkgs <- available.packages(
  repos = "https://cloud.r-project.org",
  type = "source"
)[, "Package"]

if (length(available_pkgs) == 0L) {
  stop("Failed to fetch CRAN package list from https://cloud.r-project.org")
}

meta <- lapply(widgets, function(wdgt) {
  is_on_cran <- wdgt$name %in% available_pkgs

  # if it's not hosted on GitHub, still record CRAN status
  if (is.null(wdgt$ghuser)) {
    return(list(
      cran = is_on_cran,
      stargazers_count = 0L,
      open_issues_count = 0L,
      forks_count = 0L,
      watchers_count = 0L
    ))
  }

  message("*** getting meta data for: ", wdgt$ghuser, " ", wdgt$ghrepo)

  res <- try(gh("GET /repos/:owner/:repo", owner = wdgt$ghuser, repo = wdgt$ghrepo))

  if (inherits(res, "try-error")) {
    return(list(
      cran = is_on_cran,
      stargazers_count = 0L,
      open_issues_count = 0L,
      forks_count = 0L,
      watchers_count = 0L
    ))
  }

  Sys.sleep(1)

  res$cran <- is_on_cran

  res[c("cran", "stargazers_count", "open_issues_count", "forks_count", "watchers_count")]
})

nm <- vapply(widgets, function(x) x$name, FUN.VALUE = character(1))
names(meta) <- paste0(nm, "_stars")

all_good <- vapply(
  meta,
  function(x) {
    is.logical(x$cran) &&
      length(x$cran) == 1L &&
      !is.na(x$cran) &&
      is.numeric(x$stargazers_count)
  },
  FUN.VALUE = logical(1)
)

if (all(all_good) && length(widgets) == length(meta)) {
  message("* saving results")
  cat(toJSON(meta, auto_unbox = TRUE, pretty = TRUE), file = "github_meta.json")
} else {
  stop("ERROR - NOT UPDATING REPO")
}

