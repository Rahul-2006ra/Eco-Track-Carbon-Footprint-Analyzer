/* ===== EcoTrack Frontend Script ===== */

let pieChart = null;
let barChart = null;
let trendChart = null;

const CATEGORY_ICONS = {
  "Travel": "🚗",
  "Electricity": "⚡",
  "Cooking Gas": "🔥",
  "Waste": "🗑️",
  "Water": "💧"
};

const CATEGORY_COLORS = [
  "#2dbe6c", "#1a6b35", "#f0a500", "#e05252", "#5b8dee"
];

// ===== LOADING OVERLAY =====
function showLoading() {
  let overlay = document.getElementById("loadingOverlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "loadingOverlay";
    overlay.className = "loading-overlay";
    overlay.innerHTML = `
      <div class="loading-spinner">
        <span class="spinner-leaf">🌿</span>
        <p>Calculating your footprint...</p>
      </div>`;
    document.body.appendChild(overlay);
  }
  overlay.classList.add("show");
}

function hideLoading() {
  const overlay = document.getElementById("loadingOverlay");
  if (overlay) overlay.classList.remove("show");
}

// ===== MAIN ANALYZE FUNCTION =====
async function analyze() {
  const btn = document.getElementById("analyzeBtn");
  btn.classList.add("loading");
  btn.innerHTML = `<span class="btn-icon">⏳</span> Analyzing...`;
  showLoading();

  const payload = {
    travel_distance: parseFloat(document.getElementById("travel_distance").value) || 0,
    travel_mode: document.getElementById("travel_mode").value,
    electricity_kwh: parseFloat(document.getElementById("electricity_kwh").value) || 0,
    cooking_gas_kg: parseFloat(document.getElementById("cooking_gas_kg").value) || 0,
    waste_kg: parseFloat(document.getElementById("waste_kg").value) || 0,
    water_liters: parseFloat(document.getElementById("water_liters").value) || 0,
  };

  try {
    const response = await fetch("/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) throw new Error("Server error");
    const data = await response.json();
    renderResults(data);
  } catch (err) {
    alert("Something went wrong. Please try again.");
    console.error(err);
  } finally {
    hideLoading();
    btn.classList.remove("loading");
    btn.innerHTML = `<span class="btn-icon">🔍</span> Analyze My Footprint`;
  }
}

// ===== RENDER ALL RESULTS =====
function renderResults(data) {
  const panel = document.getElementById("resultsPanel");
  panel.style.display = "flex";

  renderScoreCard(data);
  renderBreakdownTable(data.breakdown, data.total_emission);
  renderPieChart(data.breakdown);
  renderBarChart(data.breakdown);
  renderTrendChart(data.weekly_trend, data.total_emission);
  renderTips(data.tips);

  panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ===== SCORE CARD =====
function renderScoreCard(data) {
  const score = data.eco_score;
  const circumference = 327; // 2 * PI * 52

  document.getElementById("scoreNumber").textContent = score;
  document.getElementById("scoreLabel").textContent = data.score_label;
  document.getElementById("totalEmission").textContent = data.total_emission;

  // Animate ring
  const offset = circumference - (score / 100) * circumference;
  const ringFill = document.getElementById("ringFill");
  ringFill.style.strokeDashoffset = offset;

  // Color ring by score
  if (score >= 70) ringFill.style.stroke = "#2dbe6c";
  else if (score >= 40) ringFill.style.stroke = "#f0a500";
  else ringFill.style.stroke = "#e05252";

  // Comparison pills
  const { india_avg, world_avg, vs_india, saved_vs_world } = data.comparisons;
  const total = data.total_emission;

  let pillsHTML = "";

  if (vs_india < 0) {
    pillsHTML += `<span class="pill pill-green">✅ ${Math.abs(vs_india).toFixed(1)} kg below India avg</span>`;
  } else {
    pillsHTML += `<span class="pill pill-amber">⚠️ ${vs_india.toFixed(1)} kg above India avg</span>`;
  }

  if (saved_vs_world > 0) {
    pillsHTML += `<span class="pill pill-green">🌍 ${saved_vs_world.toFixed(1)} kg below world avg</span>`;
  } else {
    pillsHTML += `<span class="pill pill-red">🌍 ${Math.abs(saved_vs_world).toFixed(1)} kg above world avg</span>`;
  }

  document.getElementById("comparisonPills").innerHTML = pillsHTML;
}

// ===== BREAKDOWN TABLE =====
function renderBreakdownTable(breakdown, total) {
  const container = document.getElementById("breakdownTable");
  container.innerHTML = "";

  const maxVal = Math.max(...Object.values(breakdown), 0.001);

  Object.entries(breakdown).forEach(([category, value]) => {
    const pct = total > 0 ? Math.round((value / total) * 100) : 0;
    const barWidth = total > 0 ? (value / maxVal) * 100 : 0;
    const icon = CATEGORY_ICONS[category] || "📦";

    const row = document.createElement("div");
    row.className = "breakdown-row";
    row.innerHTML = `
      <div class="breakdown-label">${icon} ${category}</div>
      <div class="breakdown-bar-wrap">
        <div class="breakdown-bar" style="width: 0%" data-target="${barWidth}"></div>
      </div>
      <div class="breakdown-value">${value.toFixed(2)} kg<br><small style="color:#6b7280;font-weight:400">${pct}%</small></div>
    `;
    container.appendChild(row);
  });

  // Animate bars
  requestAnimationFrame(() => {
    document.querySelectorAll(".breakdown-bar").forEach(bar => {
      const target = bar.dataset.target;
      bar.style.width = target + "%";
    });
  });
}

// ===== PIE CHART =====
function renderPieChart(breakdown) {
  const ctx = document.getElementById("pieChart");
  if (pieChart) pieChart.destroy();

  const labels = Object.keys(breakdown);
  const values = Object.values(breakdown);

  pieChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: labels.map((l, i) => `${CATEGORY_ICONS[l] || ""} ${l}`),
      datasets: [{
        data: values,
        backgroundColor: CATEGORY_COLORS,
        borderWidth: 2,
        borderColor: "#fff",
        hoverOffset: 10,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      cutout: "60%",
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            font: { family: "DM Sans", size: 12 },
            color: "#2d2d2d",
            padding: 14,
          }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.label}: ${ctx.parsed.toFixed(3)} kg CO₂`
          }
        }
      }
    }
  });
}

// ===== BAR CHART =====
function renderBarChart(breakdown) {
  const ctx = document.getElementById("barChart");
  if (barChart) barChart.destroy();

  const labels = Object.keys(breakdown).map(l => `${CATEGORY_ICONS[l] || ""} ${l}`);
  const values = Object.values(breakdown);

  barChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "kg CO₂",
        data: values,
        backgroundColor: CATEGORY_COLORS,
        borderRadius: 8,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.parsed.y.toFixed(3)} kg CO₂`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "#e0e8e0" },
          ticks: {
            font: { family: "DM Sans", size: 11 },
            color: "#6b7280",
            callback: (v) => v + " kg"
          }
        },
        x: {
          grid: { display: false },
          ticks: { font: { family: "DM Sans", size: 11 }, color: "#2d2d2d" }
        }
      }
    }
  });
}

// ===== SWITCH CHART TAB =====
function switchTab(type) {
  const pieCanvas = document.getElementById("pieChart");
  const barCanvas = document.getElementById("barChart");
  const tabs = document.querySelectorAll(".tab-btn");

  tabs.forEach(t => t.classList.remove("active"));

  if (type === "pie") {
    pieCanvas.style.display = "block";
    barCanvas.style.display = "none";
    tabs[0].classList.add("active");
  } else {
    pieCanvas.style.display = "none";
    barCanvas.style.display = "block";
    tabs[1].classList.add("active");
  }
}

// ===== WEEKLY TREND CHART =====
function renderTrendChart(weeklyTrend, todayTotal) {
  const ctx = document.getElementById("trendChart");
  if (trendChart) trendChart.destroy();

  const labels = weeklyTrend.map(d => d.day);
  const values = weeklyTrend.map(d => d.value);
  const weekTotal = values.reduce((a, b) => a + b, 0);
  const worldWeekly = 13.0 * 7;
  const saved = Math.max(0, worldWeekly - weekTotal).toFixed(2);

  trendChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Daily CO₂ (kg)",
        data: values,
        borderColor: "#2dbe6c",
        backgroundColor: "rgba(45,190,108,0.12)",
        fill: true,
        tension: 0.45,
        pointBackgroundColor: "#1a6b35",
        pointRadius: 5,
        pointHoverRadius: 8,
        borderWidth: 2.5,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.parsed.y.toFixed(2)} kg CO₂`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "#e0e8e0" },
          ticks: {
            font: { family: "DM Sans", size: 11 },
            color: "#6b7280",
            callback: (v) => v + " kg"
          }
        },
        x: {
          grid: { display: false },
          ticks: { font: { family: "DM Sans", size: 11 }, color: "#2d2d2d" }
        }
      }
    }
  });

  // Reward banner
  const banner = document.getElementById("rewardBanner");
  if (parseFloat(saved) > 0) {
    banner.style.display = "flex";
    banner.innerHTML = `🏆 Compared to the world average, you saved <strong>&nbsp;${saved} kg CO₂&nbsp;</strong> this week!`;
  } else {
    banner.style.display = "none";
  }
}

// ===== TIPS =====
function renderTips(tips) {
  const container = document.getElementById("tipsList");
  container.innerHTML = "";

  if (!tips || tips.length === 0) {
    container.innerHTML = `<p style="color:#6b7280">No specific tips at this time. You're doing great!</p>`;
    return;
  }

  tips.forEach((tip, i) => {
    const item = document.createElement("div");
    item.className = "tip-item";
    item.style.animationDelay = `${i * 0.08}s`;
    item.innerHTML = `<span class="tip-num">${i + 1}</span><span>${tip}</span>`;
    container.appendChild(item);
  });
}

// ===== ENTER KEY SUPPORT =====
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") analyze();
});
