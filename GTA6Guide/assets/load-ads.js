async function loadAds() {
  const containers = document.querySelectorAll("[data-ads-path]");
  for (const container of containers) {
    try {
      const response = await fetch(container.getAttribute("data-ads-path"));
      if (!response.ok) continue;
      const doc = new DOMParser().parseFromString(await response.text(), "text/html");
      const sections = doc.querySelectorAll(".amazon-section, .disclaimer, .accelerator-section");
      container.replaceChildren(...Array.from(sections, section => document.importNode(section, true)));
      for (const script of doc.querySelectorAll("script[data-ad-position]")) {
        const raw = script.getAttribute("src");
        if (!raw) continue;
        const src = new URL(raw, response.url || document.baseURI).href;
        if (Array.from(document.scripts).some(existing => existing.src === src)) continue;
        const copy = document.createElement("script");
        copy.src = src;
        copy.setAttribute("data-ad-position", script.getAttribute("data-ad-position"));
        (script.getAttribute("data-ad-position") === "head" ? document.head : document.body).appendChild(copy);
      }
    } catch (error) {
      console.warn("Advertisement section unavailable.", error);
    }
  }
}
document.addEventListener("DOMContentLoaded", loadAds);

