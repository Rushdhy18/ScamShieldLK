try {
  document.documentElement.dataset.theme = localStorage.getItem("scamshield-theme") === "dark" ? "dark" : "light";
} catch {
  document.documentElement.dataset.theme = "light";
}
