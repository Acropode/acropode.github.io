import { label, language } from "./data.js";

export function h(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));

  return node;
}

const link = (text, href) =>
  /^https:\/\//.test(href) &&
  h("a", { className: "btn", textContent: text, href, target: "_blank", rel: "noopener" });

export function card(item, showCategory) {
  const actions = h(
    "div",
    { className: "row" },
    h("button", { textContent: "Copy install link", ariaLive: "polite" }),
    link("Website", item.website),
  );
  actions.firstChild.dataset.copy = item.install;

  const tags = [showCategory && item.category, ...item.tags].filter(Boolean);

  return h(
    "article",
    {},
    h(
      "div",
      { className: "head" },
      h("img", { src: item.icon, alt: "", width: 44, height: 44, loading: "lazy" }),
      h("div", {}, h("h2", { textContent: item.name }), h("small", { textContent: item.id })),
      item.version && h("small", { textContent: "v" + item.version }),
    ),
    h("p", { textContent: item.description }),
    h(
      "div",
      { className: "row" },
      ...tags.map((t) => h("span", { className: "tag", textContent: label(t) })),
      h("small", { textContent: item.langs.map(language).join(", ") }),
    ),
    actions,
  );
}
