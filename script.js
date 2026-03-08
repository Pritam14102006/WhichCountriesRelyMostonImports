const data = [
  { rank: 1, country: "Hong Kong SAR", region: "Asia", share: 178 },
  { rank: 2, country: "Luxembourg", region: "Europe", share: 160 },
  { rank: 3, country: "San Marino", region: "Europe", share: 155 },
  { rank: 4, country: "Singapore", region: "Asia", share: 144 },
  { rank: 5, country: "Djibouti", region: "Africa", share: 115 },
  { rank: 6, country: "Nauru", region: "Oceania", share: 111 },
  { rank: 7, country: "Seychelles", region: "Africa", share: 103 },
  { rank: 8, country: "Ireland", region: "Europe", share: 102 },
  { rank: 9, country: "Kiribati", region: "Oceania", share: 102 },
  { rank: 10, country: "Malta", region: "Europe", share: 100 },
  { rank: 11, country: "Somalia", region: "Africa", share: 99 },
  { rank: 12, country: "Lesotho", region: "Africa", share: 99 },
  { rank: 13, country: "Cyprus", region: "Asia", share: 93 },
  { rank: 14, country: "UAE", region: "Asia", share: 92 },
  { rank: 15, country: "Slovak Republic", region: "Europe", share: 86 },
  { rank: 16, country: "Timor-Leste", region: "Asia", share: 85 },
  { rank: 17, country: "Kyrgyz Republic", region: "Asia", share: 84 },
  { rank: 18, country: "Vietnam", region: "Asia", share: 84 },
  { rank: 19, country: "Cuba", region: "North America", share: 82 },
  { rank: 20, country: "Marshall Islands", region: "Oceania", share: 82 },
  { rank: 21, country: "Palau", region: "Oceania", share: 80 },
  { rank: 22, country: "Belgium", region: "Europe", share: 80 },
  { rank: 23, country: "Mauritius", region: "Africa", share: 78 },
  { rank: 24, country: "Maldives", region: "Asia", share: 78 },
  { rank: 25, country: "Armenia", region: "Asia", share: 76 },
  { rank: 26, country: "Aruba", region: "North America", share: 76 },
  { rank: 27, country: "Estonia", region: "Europe", share: 75 },
  { rank: 28, country: "Slovenia", region: "Europe", share: 75 },
  { rank: 29, country: "North Macedonia", region: "Europe", share: 75 },
  { rank: 30, country: "Lebanon", region: "Asia", share: 74 }
];

const palette = {
  Asia: "#2f7d84",
  Europe: "#4d7597",
  Africa: "#79a47d",
  Oceania: "#9c89b8",
  "North America": "#c09963"
};

const state = {
  region: "All",
  threshold: 70,
  search: "",
  desc: true
};

const regionFilter = document.getElementById("regionFilter");
const searchInput = document.getElementById("searchInput");
const thresholdRange = document.getElementById("thresholdRange");
const thresholdValue = document.getElementById("thresholdValue");
const sortToggle = document.getElementById("sortToggle");

const kpiGrid = document.getElementById("kpiGrid");
const tableBody = document.getElementById("tableBody");
const resultCount = document.getElementById("resultCount");
const barChart = document.getElementById("barChart");
const donut = document.getElementById("donut");
const regionLegend = document.getElementById("regionLegend");

function riskBand(share) {
  if (share >= 100) return { label: "Very High", cls: "high" };
  if (share >= 85) return { label: "High", cls: "medium" };
  return { label: "Elevated", cls: "low" };
}

function setupFilters() {
  const regions = ["All", ...new Set(data.map((d) => d.region))];
  regionFilter.innerHTML = regions
    .map((region) => `<option value="${region}">${region}</option>`)
    .join("");

  regionFilter.addEventListener("change", (e) => {
    state.region = e.target.value;
    render();
  });

  searchInput.addEventListener("input", (e) => {
    state.search = e.target.value.toLowerCase().trim();
    render();
  });

  thresholdRange.addEventListener("input", (e) => {
    state.threshold = Number(e.target.value);
    thresholdValue.textContent = `${state.threshold}%`;
    render();
  });

  sortToggle.addEventListener("click", () => {
    state.desc = !state.desc;
    sortToggle.textContent = state.desc ? "Sort: Highest First" : "Sort: Lowest First";
    render();
  });
}

function filteredData() {
  return data
    .filter((d) => (state.region === "All" ? true : d.region === state.region))
    .filter((d) => d.share >= state.threshold)
    .filter((d) => (state.search ? d.country.toLowerCase().includes(state.search) : true));
}

function renderKpis(rows) {
  const max = rows.length ? Math.max(...rows.map((d) => d.share)) : 0;
  const avg = rows.length ? (rows.reduce((a, b) => a + b.share, 0) / rows.length).toFixed(1) : 0;
  const over100 = rows.filter((d) => d.share >= 100).length;
  const top = rows.length ? rows.slice().sort((a, b) => b.share - a.share)[0].country : "-";

  const cards = [
    { label: "Countries Shown", value: rows.length },
    { label: "Average Import Share", value: `${avg}%` },
    { label: "At/Above 100%", value: over100 },
    { label: "Highest in View", value: top }
  ];

  kpiGrid.innerHTML = cards
    .map(
      (k) => `
      <article class="kpi">
        <span class="label">${k.label}</span>
        <strong class="value">${k.value}</strong>
      </article>
    `
    )
    .join("");

  if (!rows.length && data.length) {
    kpiGrid.innerHTML += `
      <article class="kpi">
        <span class="label">Max in Current Data</span>
        <strong class="value">${max}%</strong>
      </article>
    `;
  }
}

function renderTable(rows) {
  resultCount.textContent = `Showing ${rows.length} of ${data.length} countries/entities`;

  if (!rows.length) {
    tableBody.innerHTML = `<tr><td colspan="5">No matches found for current filters.</td></tr>`;
    return;
  }

  const sorted = rows.slice().sort((a, b) => (state.desc ? b.share - a.share : a.share - b.share));

  tableBody.innerHTML = sorted
    .map((d) => {
      const band = riskBand(d.share);
      return `
        <tr>
          <td>${d.rank}</td>
          <td>${d.country}</td>
          <td>${d.region}</td>
          <td><strong>${d.share}%</strong></td>
          <td><span class="band ${band.cls}">${band.label}</span></td>
        </tr>
      `;
    })
    .join("");
}

function renderBars(rows) {
  const sorted = rows.slice().sort((a, b) => (state.desc ? b.share - a.share : a.share - b.share)).slice(0, 15);

  if (!sorted.length) {
    barChart.innerHTML = `<p class="muted">No chart data after filtering.</p>`;
    return;
  }

  const max = Math.max(...sorted.map((d) => d.share));

  barChart.innerHTML = sorted
    .map(
      (d) => `
      <div class="bar-row">
        <span class="bar-label" title="${d.country}">${d.country}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${(d.share / max) * 100}%"></div></div>
        <span class="bar-value">${d.share}%</span>
      </div>
    `
    )
    .join("");
}

function renderRegionDonut(rows) {
  if (!rows.length) {
    donut.style.background = "#edf4f6";
    regionLegend.innerHTML = `<li class="muted">No regional composition to display.</li>`;
    return;
  }

  const total = rows.length;
  const counts = rows.reduce((acc, curr) => {
    acc[curr.region] = (acc[curr.region] || 0) + 1;
    return acc;
  }, {});

  let angle = 0;
  const slices = Object.entries(counts).map(([region, count]) => {
    const pct = (count / total) * 100;
    const start = angle;
    angle += pct;
    return `${palette[region]} ${start}% ${angle}%`;
  });

  donut.style.background = `conic-gradient(${slices.join(",")})`;

  regionLegend.innerHTML = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([region, count]) => {
      const pct = ((count / total) * 100).toFixed(1);
      return `
        <li>
          <span class="swatch" style="background:${palette[region]}"></span>
          <span>${region}: <strong>${count}</strong> (${pct}%)</span>
        </li>
      `;
    })
    .join("");
}

function render() {
  const rows = filteredData();
  renderKpis(rows);
  renderTable(rows);
  renderBars(rows);
  renderRegionDonut(rows);
}

setupFilters();
render();
