(() => {
  for (const chart of document.querySelectorAll("[data-flood-comparison]")) {
    if (chart.dataset.ready) continue;
    chart.dataset.ready = "true";
    const data = JSON.parse(chart.querySelector("[data-flood-values]").textContent);
    const category = chart.querySelector("[data-flood-category]");
    const metric = chart.querySelector("[data-flood-metric]");
    const rows = chart.querySelectorAll(".flood-bars li");
    const scales = {};
    for (const key of ["share", "concentration"]) {
      const max = Math.max(...data.categories.flatMap(item => item[key]));
      const step = key === "share" ? 5 : 0.5;
      scales[key] = Math.ceil(max / step) * step;
    }
    function render() {
      const item = data.categories[Number(category.value)];
      const key = metric.value;
      const share = key === "share";
      chart.querySelector("[data-flood-title]").textContent =
        item.category + (share ? " · Share of all places" : " · Relative concentration");
      const bars = chart.querySelector(".flood-bars");
      bars.classList.toggle("show-reference", !share);
      bars.style.setProperty("--reference", (100 / scales[key]) + "%");
      rows.forEach((row, i) => {
        const value = item[key][i];
        row.querySelector("i").style.width = (100 * value / scales[key]) + "%";
        row.querySelector("strong").textContent = share ? value.toFixed(1) + "%" : value.toFixed(2);
      });
      chart.querySelector("[data-flood-note]").textContent = share
        ? "Each bar gives the percentage of all points of interest in that neighborhood type classified as " + item.category.toLowerCase() + "."
        : "The marker at 1.00 is the regional reference. A higher value means this category is more concentrated in that neighborhood type.";
    }
    category.addEventListener("change", render);
    metric.addEventListener("change", render);
    chart.querySelector(".flood-controls").hidden = false;
    render();
  }
})();
