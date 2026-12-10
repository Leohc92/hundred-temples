/* 百寺行记 · 按到访坐标绘制足迹地图 */
(function () {
  "use strict";

  const map = document.getElementById("atlas-map");
  if (!map) return;

  const posts = (window.POSTS || []).filter(post =>
    Number.isFinite(post.lat) && Math.abs(post.lat) <= 90 &&
    Number.isFinite(post.lng) && Math.abs(post.lng) <= 180
  ).sort((a, b) => b.date.localeCompare(a.date));
  if (!posts.length) {
    document.getElementById("atlas-empty").hidden = false;
    return;
  }

  const drawing = map.querySelector("svg");
  const land = document.getElementById("atlas-land");
  const leaders = document.getElementById("atlas-leaders");
  const markerList = document.getElementById("atlas-markers");
  const template = document.getElementById("atlas-marker-template");
  const views = document.querySelector(".atlas-views");
  const viewButtons = views.querySelectorAll("[data-map-view]");
  const svgNamespace = "http://www.w3.org/2000/svg";
  const edge = 24;
  const spacing = 47;
  let view = "world";

  // Match the equirectangular coordinates in world-land.svg.
  const locations = posts.map(post => {
    const link = template.content.firstElementChild.cloneNode(true);
    const name = post.temple || post.title;
    const label = [name, post.city].filter(Boolean).join(" · ");
    link.href = "post.html?slug=" + encodeURIComponent(post.slug);
    link.setAttribute("aria-label", "读" + label + "行记");
    link.querySelector(".atlas-marker-name").textContent = label;
    markerList.append(link);
    return { x: post.lng + 180, y: 90 - post.lat, link };
  });

  const minX = Math.min(...locations.map(location => location.x));
  const maxX = Math.max(...locations.map(location => location.x));
  const minY = Math.min(...locations.map(location => location.y));
  const maxY = Math.max(...locations.map(location => location.y));

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function projection(width, height) {
    const worldScale = Math.min((width - 24) / 360, (height - 24) / 180);
    let scale = worldScale;
    let centerX = 180;
    let centerY = 90;
    if (view === "visits") {
      scale = Math.max(worldScale, Math.min(
        (width - 112) / Math.max(maxX - minX, 1),
        (height - 112) / Math.max(maxY - minY, 1),
        12
      ));
      const insetX = Math.min(180, width / (2 * scale));
      const insetY = Math.min(90, height / (2 * scale));
      centerX = clamp((minX + maxX) / 2, insetX, 360 - insetX);
      centerY = clamp((minY + maxY) / 2, insetY, 180 - insetY);
    }
    return { scale, left: width / 2 - centerX * scale, top: height / 2 - centerY * scale };
  }

  function overlaps(point, positions) {
    return positions.some(position =>
      Math.abs(position.x - point.x) < spacing && Math.abs(position.y - point.y) < spacing
    );
  }

  // Keep well-separated marks over their locations. Stagger crowded marks
  // and draw a leader back to the corresponding point on the map.
  function placeMarkers(points, width, height, columns) {
    const rows = 1 + Math.floor((height - 2 * edge) / spacing);
    const slots = Array.from({ length: rows * columns }, (_, index) => ({
      x: (width - (columns - 1) * spacing) / 2 + index % columns * spacing,
      y: (height - (rows - 1) * spacing) / 2 + Math.floor(index / columns) * spacing
    }));

    function arrange(useExactPositions) {
      const positions = [];
      for (const point of points) {
        const preferred = {
          x: clamp(point.x, edge, width - edge),
          y: clamp(point.y, edge, height - edge)
        };
        let position = useExactPositions && !overlaps(preferred, positions) ? preferred : null;
        if (!position) {
          const nearby = useExactPositions ? [-spacing, -spacing / 2, 0, spacing / 2, spacing].flatMap(dx =>
            [-spacing, 0, spacing].map(dy => ({ x: preferred.x + dx, y: preferred.y + dy }))
          ).filter(slot => slot.x >= edge && slot.x <= width - edge && slot.y >= edge && slot.y <= height - edge) : [];
          let closest = Infinity;
          for (const slot of [...nearby, ...slots]) {
            const distance = (slot.x - point.x) ** 2 + (slot.y - point.y) ** 2;
            if (distance >= closest || overlaps(slot, positions)) continue;
            position = slot;
            closest = distance;
          }
        }
        if (!position) return null;
        positions.push(position);
      }
      return positions;
    }

    return arrange(true) || arrange(false);
  }

  function addLeader(layer, point, position) {
    const line = document.createElementNS(svgNamespace, "line");
    line.setAttribute("x1", point.x);
    line.setAttribute("y1", point.y);
    line.setAttribute("x2", position.x);
    line.setAttribute("y2", position.y);
    const dot = document.createElementNS(svgNamespace, "circle");
    dot.setAttribute("cx", point.x);
    dot.setAttribute("cy", point.y);
    dot.setAttribute("r", 2);
    layer.append(line, dot);
  }

  function render() {
    const width = map.clientWidth;
    if (width < 2 * edge) return;
    const columns = 1 + Math.floor((width - 2 * edge) / spacing);
    const minHeight = 2 * edge + (Math.ceil(locations.length / columns) - 1) * spacing;
    map.style.minHeight = (minHeight + 2) + "px";
    const height = map.clientHeight;
    const { scale, left, top } = projection(width, height);
    drawing.setAttribute("viewBox", "0 0 " + width + " " + height);
    land.setAttribute("transform", "translate(" + left + " " + top + ") scale(" + scale + ")");

    const points = locations.map(location => ({
      x: left + location.x * scale,
      y: top + location.y * scale
    }));
    const positions = placeMarkers(points, width, height, columns);
    const lines = document.createDocumentFragment();
    locations.forEach(({ link }, index) => {
      const position = positions[index];
      const point = points[index];
      link.style.setProperty("--marker-x", position.x + "px");
      link.style.setProperty("--marker-y", position.y + "px");
      link.dataset.align = position.x < width * .35 ? "left" : position.x > width * .65 ? "right" : "center";
      link.toggleAttribute("data-label-below", position.y < 62);
      if (Math.hypot(position.x - point.x, position.y - point.y) > 16) addLeader(lines, point, position);
    });
    leaders.replaceChildren(lines);
    map.setAttribute("data-positioned", "");
  }

  for (const button of viewButtons) {
    button.addEventListener("click", () => {
      view = button.dataset.mapView;
      for (const control of viewButtons) control.setAttribute("aria-pressed", String(control === button));
      render();
    });
  }

  views.hidden = false;
  document.getElementById("atlas-legend").hidden = false;
  render();
  new ResizeObserver(render).observe(map);
})();
