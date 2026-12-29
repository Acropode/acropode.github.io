import "./layout.js";
import { load, label, language } from "./data.js";
import { h, card } from "./ui.js";

const main = document.querySelector("main");
const root = document.documentElement;

const system = matchMedia("(prefers-color-scheme: dark)");
const toggle = document.querySelector("#theme");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : system.matches);
const paint = () => (toggle.firstElementChild.className = `icon ${isDark() ? "sunny" : "moon"}`);
const normalize = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

toggle.onclick = () => {
  const theme = isDark() ? "light" : "dark";
  root.dataset.theme = theme === (system.matches ? "dark" : "light") ? "" : theme;

  try {
    sessionStorage.theme = root.dataset.theme;
  } catch {}

  paint();
};

system.onchange = () => {
  root.dataset.theme = "";

  try {
    sessionStorage.removeItem("theme");
  } catch {}

  paint();
};

paint();

document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-copy]");

  if (!button) return;

  const text = (button.dataset.label ||= button.textContent);
  button.style.minWidth = `${button.offsetWidth}px`;

  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = "Copied";
  } catch {
    prompt("Copy this link", button.dataset.copy);
  }
  setTimeout(() => (button.textContent = text), 1500);
});

async function listing(app) {
  const title = main.querySelector("h1");

  let items;

  try {
    items = await load(app);
  } catch (error) {
    console.error(error);
    main.replaceChildren(
      title,
      h("p", {
        textContent: "The extension list could not be loaded. Check your connection and reload.",
      }),
      h("button", { textContent: "Reload", onclick: () => location.reload() }),
    );

    return;
  }

  let category = "";
  let shown = 0;
  let results = [];
  const unique = (values) => [...new Set(values)].sort();
  const search = h("input", {
    type: "search",
    placeholder: "Search extensions",
    ariaLabel: "Search extensions",
  });

  const lang = h(
    "select",
    { ariaLabel: "Language" },
    new Option("All languages", ""),
    ...unique(items.flatMap((i) => i.langs)).map((c) => new Option(language(c), c)),
  );

  const filters = h(
    "div",
    { className: "row" },
    ...["", ...unique(items.map((i) => i.category))].map((key) =>
      h("button", {
        textContent: key ? label(key) : "All",
        ariaPressed: String(!key),
        onclick: (event) => {
          category = key;
          for (const b of filters.children) b.ariaPressed = String(b === event.target);
          update();
        },
      }),
    ),
  );

  const grid = h("div", { className: "grid" });
  const empty = h("p", { textContent: "No extension matches. Try another search or filter." });
  const end = h("div", { style: "height:1px" });

  function more() {
    grid.append(...results.slice(shown, (shown += 9)).map((i) => card(i, !category)));

    observer.unobserve(end);

    if (shown < results.length) observer.observe(end);
  }

  function update() {
    const query = normalize(search.value.trim());
    results = items.filter(
      (i) =>
        (!category || i.category === category) &&
        (!lang.value || i.langs.includes(lang.value)) &&
        normalize(`${i.name} ${i.id} ${i.description}`).includes(query),
    );
    shown = 0;
    grid.replaceChildren();
    empty.hidden = results.length > 0;
    more();
  }

  const observer = new IntersectionObserver((entries) => entries[0].isIntersecting && more(), {
    rootMargin: "200px",
  });

  search.oninput = lang.onchange = update;

  lang.onpointerdown = () => (lang.dataset.pointer = "true");

  lang.onkeydown = lang.onblur = () => delete lang.dataset.pointer;

  main.replaceChildren(
    title,
    h("div", { className: "row" }, search, lang),
    filters,
    grid,
    empty,
    end,
  );

  update();
}

if (main.dataset.app) listing(main.dataset.app);
