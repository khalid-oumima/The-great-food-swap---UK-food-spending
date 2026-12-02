(function () {
  "use strict";
  // Data: £ per person per week, current prices (source: Defra UKExp_17Sep26, see spreadsheet)
  var D = {
    labels: [
      "2015/16",
      "2016/17",
      "2017/18",
      "2018/19",
      "2019/20",
      "2020/21",
      "2021/22",
      "2022/23",
      "2023/24",
      "2024/25",
    ],
    "Household shop": [
      25.988, 26.558, 27.54, 28.32, 28.829, 31.56, 28.228, 29.665, 32.297,
      33.625,
    ],
    "Eating out": [
      9.824, 10.705, 10.652, 11.158, 11.754, 2.695, 6.81, 7.754, 8.674, 9.874,
    ],
    "Fruit & veg": [
      5.951, 6.201, 6.378, 6.556, 6.541, 7.434, 6.434, 6.601, 7.251, 7.771,
    ],
    "Meat & meat products": [
      5.947, 6.115, 6.257, 6.307, 6.385, 6.918, 5.955, 6.277, 6.925, 7.276,
    ],
    Eggs: [0.283, 0.29, 0.301, 0.316, 0.324, 0.34, 0.305, 0.393, 0.428, 0.528],
    Bread: [
      1.112, 1.118, 1.186, 1.183, 1.261, 1.177, 1.13, 1.291, 1.353, 1.358,
    ],
    Cheese: [
      0.798, 0.846, 0.874, 0.901, 0.921, 1.069, 0.967, 1.043, 1.107, 1.157,
    ],
    Confectionery: [
      1.139, 1.117, 1.22, 1.162, 1.319, 1.521, 1.334, 1.377, 1.433, 1.547,
    ],
    "Soft drinks": [
      0.916, 0.924, 0.999, 1.122, 1.106, 1.241, 1.189, 1.226, 1.406, 1.355,
    ],
  };
  var N = [
    "Household shop",
    "Eating out",
    "Fruit & veg",
    "Meat & meat products",
    "Eggs",
    "Bread",
    "Cheese",
    "Confectionery",
    "Soft drinks",
  ];
  var COL = {
    "Household shop": "#2f6fe0",
    "Eating out": "#d6283f",
    "Fruit & veg": "#2e9e5b",
    "Meat & meat products": "#a0643a",
    Eggs: "#d9a000",
    Bread: "#7a7d2e",
    Cheese: "#f07f1d",
    Confectionery: "#a34fc0",
    "Soft drinks": "#12a3a8",
  };
  var PS = [
    "circle",
    "rect",
    "triangle",
    "rectRot",
    "star",
    "crossRot",
    "cross",
    "rectRounded",
    "circle",
  ];
  var NOTE = {
    "Eating out|5":
      "Pubs, cafés and restaurants were shut or restricted for much of this year.",
    "Household shop|6":
      "As hospitality reopened, shopping baskets shrank back.",
    "Eggs|9": "Egg spending has risen every year since 2021/22.",
  };
  var B = 4,
    PER = { all: [0, 9], lockdown: [4, 6], squeeze: [6, 9] };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var S = {
    on: new Set(["Household shop", "Eating out"]),
    mode: "gbp",
    period: "all",
  };
  var chart;
  function val(n, i) {
    return S.mode === "gbp" ? D[n][i] : (D[n][i] / D[n][B]) * 100;
  }
  function fmt(v) {
    return S.mode === "gbp" ? "£" + v.toFixed(2) : v.toFixed(0);
  }
  function yt() {
    return S.mode === "gbp" ? "£ per person per week" : "Index (2019/20 = 100)";
  }
  function css(n) {
    return getComputedStyle(document.documentElement)
      .getPropertyValue(n)
      .trim();
  }
  function pct(n, i) {
    return (D[n][i] / D[n][B] - 1) * 100;
  }
  function signed(p) {
    return (p > 0 ? "+" : "") + p.toFixed(0).replace("-", "−") + "%";
  }

  function build() {
    if (chart) {
      chart.destroy();
    }
    var muted = css("--muted"),
      grid = css("--grid");
    Chart.defaults.font.family = '"Roboto Condensed",Arial,sans-serif';
    Chart.defaults.font.size = 13;
    chart = new Chart(document.getElementById("c"), {
      type: "line",
      data: {
        labels: D.labels,
        datasets: N.map(function (n, k) {
          return {
            label: n,
            data: D.labels.map(function (_, i) {
              return val(n, i);
            }),
            borderColor: COL[n],
            backgroundColor: COL[n],
            borderWidth: 3,
            tension: 0.25,
            pointStyle: PS[k],
            pointRadius: 5,
            pointHoverRadius: 8,
            hidden: !S.on.has(n),
          };
        }),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: reduce ? false : { duration: 1400, easing: "easeOutQuart" },
        interaction: { mode: "index", intersect: false },
        scales: {
          x: {
            min: PER[S.period][0],
            max: PER[S.period][1],
            grid: { color: grid },
            ticks: { color: muted },
          },
          y: {
            beginAtZero: true,
            grid: { color: grid },
            title: { display: true, text: yt(), color: muted },
            ticks: {
              color: muted,
              callback: function (v) {
                return S.mode === "gbp" ? "£" + v : v;
              },
            },
          },
        },
        plugins: {
          legend: {
            labels: { color: css("--ink"), usePointStyle: true },
            onClick: function (e, item) {
              toggle(N[item.datasetIndex]);
            },
          },
          tooltip: {
            callbacks: {
              label: function (c) {
                return c.dataset.label + ": " + fmt(c.parsed.y);
              },
              afterLabel: function (c) {
                return c.dataIndex === B
                  ? "Baseline year"
                  : signed(pct(c.dataset.label, c.dataIndex)) + " vs 2019/20";
              },
            },
          },
        },
        onClick: function (e, _els, ch) {
          var p = ch.getElementsAtEventForMode(
            e,
            "nearest",
            { intersect: false },
            true,
          )[0];
          if (p) {
            detail(p.datasetIndex, p.index);
          }
        },
      },
    });
  }

  function detail(k, i) {
    var n = N[k],
      t =
        n +
        ", " +
        D.labels[i] +
        ": £" +
        D[n][i].toFixed(2) +
        " per person per week";
    t +=
      i === B
        ? " – our baseline, the last full year before Covid."
        : " – " +
          Math.abs(pct(n, i)).toFixed(0) +
          "% " +
          (pct(n, i) < 0 ? "below" : "above") +
          " 2019/20.";
    var extra = NOTE[n + "|" + i];
    if (extra) {
      t += " " + extra;
    }
    var el = document.getElementById("detail");
    el.textContent = t;
    if (window.gsap && !reduce) {
      gsap.fromTo(
        el,
        { backgroundColor: "rgba(255,200,0,.45)" },
        { backgroundColor: css("--panel"), duration: 1.2 },
      );
    }
  }

  function refreshButtons() {
    document.querySelectorAll("#chips button").forEach(function (b) {
      b.setAttribute("aria-pressed", S.on.has(b.dataset.n));
    });
    document.querySelectorAll("#periods button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.p === S.period);
    });
    document.querySelectorAll("#modes button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.m === S.mode);
    });
  }
  function toggle(n) {
    if (S.on.has(n)) {
      if (S.on.size > 1) {
        S.on.delete(n);
      }
    } else {
      S.on.add(n);
    }
    chart.data.datasets.forEach(function (d) {
      d.hidden = !S.on.has(d.label);
    });
    chart.update();
    refreshButtons();
  }
  function setMode(m) {
    S.mode = m;
    chart.data.datasets.forEach(function (d) {
      d.data = D.labels.map(function (_, i) {
        return val(d.label, i);
      });
    });
    chart.options.scales.y.title.text = yt();
    chart.update();
    refreshButtons();
  }
  // GSAP drives the Chart.js x-axis window: the two libraries talk to each other here.
  function setPeriod(p) {
    S.period = p;
    refreshButtons();
    var sc = chart.options.scales.x,
      to = PER[p];
    if (!window.gsap || reduce) {
      sc.min = to[0];
      sc.max = to[1];
      chart.update("none");
      return;
    }
    var o = { min: sc.min, max: sc.max };
    gsap.to(o, {
      min: to[0],
      max: to[1],
      duration: 0.8,
      ease: "power2.inOut",
      onUpdate: function () {
        sc.min = o.min;
        sc.max = o.max;
        chart.update("none");
      },
    });
  }

  var chips = document.getElementById("chips");
  N.forEach(function (n) {
    var b = document.createElement("button");
    b.type = "button";
    b.dataset.n = n;
    b.innerHTML =
      '<span class="dot" style="background:' +
      COL[n] +
      '"></span>' +
      n.replace("&", "&amp;");
    b.addEventListener("click", function () {
      toggle(n);
    });
    chips.appendChild(b);
  });
  document.getElementById("periods").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) {
      setPeriod(b.dataset.p);
    }
  });
  document.getElementById("modes").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) {
      setMode(b.dataset.m);
    }
  });

  var rows =
    "<table><thead><tr><th>Year</th>" +
    N.map(function (n) {
      return "<th>" + n.replace("&", "&amp;") + "</th>";
    }).join("") +
    "</tr></thead><tbody>";
  D.labels.forEach(function (y, i) {
    rows +=
      "<tr><td>" +
      y +
      "</td>" +
      N.map(function (n) {
        return "<td>£" + D[n][i].toFixed(2) + "</td>";
      }).join("") +
      "</tr>";
  });
  document.getElementById("tbl").innerHTML = rows + "</tbody></table>";

  build();
  refreshButtons();
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", build);
})();
