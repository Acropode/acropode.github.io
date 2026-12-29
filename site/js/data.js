const RAW = "https://raw.githubusercontent.com/Acropode/extensions/main/";
const NAMES = {
  "manga-provider": "Manga",
  "onlinestream-provider": "Online streaming",
  "anime-torrent-provider": "Torrent",
  plugin: "Plugin",
  "custom-source": "Custom source",
  manga: "Manga",
  anime: "Anime",
  "light-novel": "Light novel",
  movies: "Movies & shows",
};

const languages = new Intl.DisplayNames("en", { type: "language" });
const cache = {};

export const label = (key) =>
  NAMES[key] || key.charAt(0).toUpperCase() + key.slice(1).replaceAll("-", " ");

export const language = (code) => {
  try {
    return languages.of(code);
  } catch {
    return code;
  }
};

async function json(url) {
  const response = await fetch(url, { cache: "no-cache" });

  if (!response.ok) throw new Error(response.status);

  return response.json();
}

async function seanime() {
  const list = await json(RAW + "seanime.json");

  return list.map((e) => ({
    id: e.id,
    name: e.name,
    description: e.description,
    icon: e.icon,
    category: e.type,
    tags: [],
    langs: [e.lang],
    install: e.manifestURI,
    website: e.website,
  }));
}

async function caye() {
  const { releases } = await json(RAW + "caye.json");

  return releases.map((e) => ({
    id: e.pluginId,
    name: e.name,
    description: e.description,
    icon: e.icon,
    version: e.version,
    category: e.tags[0],
    tags: e.tags.slice(1),
    langs: e.languages,
    install: e.url,
  }));
}

export function load(app) {
  cache[app] ||= { seanime, caye }
    [app]()
    .then((list) => list.sort((a, b) => a.name.localeCompare(b.name)))
    .catch((error) => {
      delete cache[app];
      throw error;
    });

  return cache[app];
}
