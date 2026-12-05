export function setupDebug(levels, startLevel, emptyMagazine) {
  if (new URLSearchParams(location.search).get("debug") !== "1") return;

  const panel = document.createElement("fieldset");
  panel.className = "debug-panel";
  panel.innerHTML = `<legend>Debug controls</legend>
    <label>Level <select></select></label>
    <button type="button">Start selected level</button>
    <label><input type="checkbox"> Force next eligible drop</label>
    <button type="button">Empty magazine</button>`;
  const select = panel.querySelector("select");
  for (const level of levels) select.add(new Option(level.name));
  const [start, empty] = panel.querySelectorAll("button");
  start.onclick = () => startLevel(select.selectedIndex);
  empty.onclick = emptyMagazine;
  document.querySelector(".cabinet").after(panel);
  return panel.querySelector("input");
}
