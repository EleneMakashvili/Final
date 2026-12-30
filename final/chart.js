import { EventBus } from "./state.js";
import { eraColors } from "./data.js";

export function initChart(dataset) {
  const container = document.getElementById("chart-container");
  const tooltip = d3.select("#tooltip");

  const eraOrder = [
    "შუა საუკუნეები",
    "ფეოდალური",
    "XIX-XX საუკუნე",
    "თანამედროვე / მოდერნიზმი"
  ];

  const grouped = eraOrder.map(era => {
    const records = dataset.filter(d => d.era === era);
    return {
      era,
      count: records.length,
      records
    };
  });

  const margin = { top: 30, right: 30, bottom: 80, left: 55 };
  const width = Math.max(container.clientWidth - margin.left - margin.right, 520);
  const height = 320 - margin.top - margin.bottom;

  const svg = d3.select("#chart-container")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand()
    .domain(grouped.map(d => d.era))
    .range([0, width])
    .padding(0.32);

  const y = d3.scaleLinear()
    .domain([0, d3.max(grouped, d => d.count) + 1])
    .range([height, 0]);

  svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .style("font-size", "11px")
    .attr("transform", "rotate(-15)")
    .style("text-anchor", "end");

  svg.append("g")
    .attr("class", "axis")
    .call(d3.axisLeft(y).ticks(6).tickFormat(d3.format("d")));

  svg.append("text")
    .attr("transform", "rotate(-90)")
    .attr("y", -40)
    .attr("x", -height / 2)
    .attr("text-anchor", "middle")
    .attr("fill", "#94a3b8")
    .style("font-size", "12px")
    .text("დოკუმენტირებული მოვლენები");

  svg.selectAll(".bar")
    .data(grouped)
    .enter()
    .append("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.era))
    .attr("y", d => y(d.count))
    .attr("width", x.bandwidth())
    .attr("height", d => height - y(d.count))
    .attr("rx", 6)
    .attr("fill", d => eraColors[d.era] || "#38bdf8")
    .on("mouseover", (event, d) => {
      const listHtml = d.records.map(r => `• ${r.year} — ${r.title}`).join("<br/>");
      tooltip
        .style("opacity", 1)
        .html(`<strong>${d.era} (${d.count} მოვლენა)</strong><br/><div style="margin-top:4px;">${listHtml}</div>`)
        .style("left", (event.pageX + 14) + "px")
        .style("top", (event.pageY - 28) + "px");
    })
    .on("mouseout", () => tooltip.style("opacity", 0))
    .on("click", function (event, d) {
      svg.selectAll(".bar").classed("selected", false);
      d3.select(this).classed("selected", true);
      EventBus.emit("eraSelected", { era: d.era });
    });

  svg.selectAll(".bar-label")
    .data(grouped)
    .enter()
    .append("text")
    .attr("x", d => x(d.era) + x.bandwidth() / 2)
    .attr("y", d => y(d.count) - 8)
    .attr("text-anchor", "middle")
    .attr("fill", "#f8fafc")
    .style("font-weight", "700")
    .style("font-size", "13px")
    .text(d => d.count);
}