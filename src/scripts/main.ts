import { initScroll } from "./scroll";
import { initReveal } from "./reveal";
import { initNav } from "./nav";
import { initNotebook } from "./notebook";
import { initDoors } from "./doors";
import { initStory } from "./story";
import { initCertificates } from "./certificates";
import { initEducation } from "./education";
import { initExperience } from "./experience";
import { initContact } from "./contact";
import { initCounters } from "./counters";
import { initMagnetic } from "./magnetic";
import { initLoader } from "./loader";

export { initScroll, initReveal };

const boot = () => {
  initScroll();
  initReveal();
  initNav();
  initNotebook();
  initDoors();
  initStory();
  initCertificates();
  initEducation();
  initExperience();
  initContact();
  initCounters();
  initMagnetic();
  initLoader();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}

document.addEventListener("astro:page-load", boot);
