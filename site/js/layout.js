const repository = "https://raw.githubusercontent.com/Acropode/extensions/main/";

const source = (name, path, file) => `
  <h2>${name}</h2>
  <p>${path}</p>
  <code>${repository + file}</code>
  <button data-copy="${repository + file}">Copy link</button>
`;

document.querySelector("header").innerHTML = `
  <a href="/" class="brand">
    <img src="/assets/icon.png" alt="" width="28" height="28">
    Acropode
  </a>
  <nav>
    <a class="btn" href="https://github.com/acropode/extensions-source" target="_blank" rel="noopener">Contribute</a>
    <button popovertarget="install">How to install</button>
    <button id="theme" aria-label="Switch theme">
      <span class="icon moon"></span>
    </button>
    <a class="btn" href="https://github.com/acropode/extensions" target="_blank" rel="noopener" aria-label="GitHub repository">
      <span class="icon logo-github"></span>
    </a>
  </nav>
`;

document.querySelector("#install").innerHTML =
  source("Caye", "Plugins › Browse › Add repository", "caye.json") +
  source("Seanime", "Extensions › Marketplace › Change repository", "seanime.json");

document.querySelector("footer").innerHTML = `
  <a href="/legal/">Legal notice and privacy</a>
  <span>Unofficial, community maintained.</span>
`;
