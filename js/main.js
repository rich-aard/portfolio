const contactEndpoint =
  "https://script.google.com/macros/s/AKfycby8hWxHLlJ2D_BEeZoRlpumbat1uetABcvewsY4syuvcLsQlWlUDerAYJyiT6dtUmYLgA/exec";

const form = document.getElementById("portfolio-contact-form");
const formStatus = document.getElementById("form-status");
const submitButton = form.querySelector(".submit-btn");

function showStatus(state, message) {
  formStatus.dataset.state = state;
  formStatus.textContent = message;
}

async function submitMessage(event) {
  event.preventDefault();
  if (submitButton.disabled) return;

  const fields = new FormData(form);
  const token = fields.get("cf-turnstile-response");
  if (!token) {
    showStatus("error", "Please complete the verification and try again.");
    return;
  }

  const payload = {
    name: fields.get("name"),
    email: fields.get("email"),
    message: fields.get("message"),
    website: fields.get("website"), // Honeypot
    token,
  };

  submitButton.disabled = true;
  showStatus("pending", "Sending your message...");

  try {
    // Apps Script returns an opaque response, so delivery cannot be confirmed.
    await fetch(contactEndpoint, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify(payload),
    });

    const current = new FormData(form);
    if (["name", "email", "message"].every((key) => current.get(key) === payload[key])) {
      form.reset();
    }
    showStatus("submitted", "Message submitted. Delivery is unconfirmed.");
  } catch (error) {
    showStatus("error", "Could not send your message. Please try again.");
    console.error("Submission error:", error);
  } finally {
    setTimeout(() => {
      submitButton.disabled = false;
    }, 5000);
    window.turnstile?.reset();
  }
}


form.addEventListener("submit", submitMessage);

const themeButton = document.querySelector(".theme");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function updateThemeButton() {
  const preference = document.documentElement.dataset.theme;
  const dark = preference ? preference === "dark" : systemDark.matches;
  themeButton.setAttribute("aria-pressed", String(dark));
  themeButton.title = dark ? "Switch to light mode" : "Switch to dark mode";
}

themeButton.addEventListener("click", () => {
  const next = themeButton.getAttribute("aria-pressed") === "true" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  updateThemeButton();
  try {
    localStorage.setItem("portfolio-theme", next);
  } catch {
    // The current page still changes theme when storage is unavailable.
  }
});
systemDark.addEventListener("change", updateThemeButton);
updateThemeButton();
themeButton.hidden = false;

const filters = document.querySelector(".filters");
const projects = [...document.querySelectorAll("details[data-category]")];
filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const category = button.dataset.filter;
  for (const choice of filters.querySelectorAll("button")) {
    choice.setAttribute("aria-pressed", String(choice === button));
  }
  for (const project of projects) {
    project.hidden = category !== "all" && project.dataset.category !== category;
  }
  const visible = projects.filter((project) => !project.hidden);
  visible.forEach((project, index) => {
    project.querySelector("summary .meta").textContent = String(index + 1).padStart(2, "0");
  });
  if (!visible.some((project) => project.open)) visible[0].open = true;
});
filters.hidden = false;

const links = [...document.querySelectorAll("nav a")];
const sections = links.map((link) => document.querySelector(link.hash));
function markSection() {
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const index = sections.findLastIndex((section) => section.getBoundingClientRect().top <= window.innerHeight * .3);
  const current = bottom ? links.at(-1) : links[Math.max(index, 0)];
  if (current.hasAttribute("aria-current")) return;
  for (const link of links) link.removeAttribute("aria-current");
  current.setAttribute("aria-current", "location");
}
window.addEventListener("scroll", markSection, { passive: true });
new ResizeObserver(markSection).observe(document.querySelector("main"));
markSection();
