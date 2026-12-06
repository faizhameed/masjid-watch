document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-voice-copy], [data-voice-share], [data-voice-social], [data-voice-email]");
  const panel = control?.closest("[data-raise-voice]");
  if (!panel) return;

  const statement = panel.querySelector("#voice-statement");
  const status = panel.querySelector("[data-voice-status]");
  const message = statement.value.trim();
  status.textContent = "";

  if (!message) {
    event.preventDefault();
    status.textContent = "Enter a statement first.";
    statement.focus();
    return;
  }

  const url = new URL(window.location.pathname, window.location.origin);
  url.hash = "raise-your-voice";
  const shareText = `${message}\n\n${url.href}`;
  const platform = control.dataset.voiceSocial;

  if (platform === "whatsapp") {
    control.href = "https://wa.me/?" + new URLSearchParams({ text: shareText });
    return;
  }
  if (platform === "x") {
    control.href = "https://x.com/intent/tweet?" + new URLSearchParams({ text: message, url: url.href });
    return;
  }
  if (control.matches("[data-voice-email]")) {
    control.href = "mailto:?subject=Protect%20mosques%20in%20India&body=" + encodeURIComponent(shareText.toWellFormed());
    return;
  }

  if (control.matches("[data-voice-share]")) {
    navigator.share({ text: shareText }).catch((error) => {
      if (error.name !== "AbortError") status.textContent = "Sharing failed. You can copy the statement instead.";
    });
    return;
  }

  const selectStatement = () => {
    const fallback = panel.querySelector("[data-voice-copy-fallback]");
    fallback.value = shareText;
    fallback.hidden = false;
    fallback.focus();
    fallback.select();
    status.textContent = "Statement and link selected. Use your device’s copy command.";
  };

  if (!navigator.clipboard?.writeText) {
    selectStatement();
    return;
  }
  navigator.clipboard.writeText(shareText).then(() => {
    status.textContent = "Statement and link copied.";
  }).catch(selectStatement);
});

function showVoiceControls() {
  for (const button of document.querySelectorAll("[data-voice-copy], [data-voice-social]")) button.hidden = false;
  if (typeof navigator.share === "function") {
    for (const button of document.querySelectorAll("[data-voice-share]")) button.hidden = false;
  }
}

showVoiceControls();
const voiceObserver = new MutationObserver(showVoiceControls);
voiceObserver.observe(document.body, { childList: true, subtree: true });

async function updatePetition(panel, data) {
  const form = panel.querySelector("[data-petition-form]");
  const button = panel.querySelector("[data-petition-sign]");
  const count = panel.querySelector("[data-petition-count]");
  const status = panel.querySelector("[data-petition-status]");

  try {
    const response = await fetch("/api/india-petition", {
      method: data ? "POST" : "GET",
      headers: data ? { "Content-Type": "application/json" } : {},
      body: data ? JSON.stringify(Object.fromEntries(data)) : undefined,
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Petition unavailable");
    const result = await response.json();
    if (!Number.isSafeInteger(result.count) || typeof result.signed !== "boolean") throw new Error("Invalid petition response");
    count.textContent = result.count.toLocaleString();
    const fallback = panel.querySelector("[data-petition-fallback]");
    if (result.canSign === false) {
      fallback.href = "/signin-with-chatgpt?return_to=" + encodeURIComponent(window.location.pathname + "#raise-your-voice");
      fallback.target = "_top";
      fallback.textContent = "Sign in to add your name";
      fallback.hidden = false;
      form.hidden = true;
      status.textContent = "";
      return;
    }
    fallback.hidden = true;
    form.hidden = result.signed;
    button.disabled = result.signed;
    button.textContent = result.signed ? "Name added" : "Add my name";
    status.textContent = result.signed ? "Your support has been recorded." : "One entry per signed-in account.";
  } catch {
    if (data) {
      button.disabled = false;
      status.textContent = "Your support could not be confirmed. Try again.";
    } else if (panel.querySelector("[data-petition-fallback]").hidden) {
      status.textContent = "Supporter count is temporarily unavailable.";
    }
  }
}

function loadPetition() {
  const panel = document.querySelector("[data-raise-voice]");
  if (!panel?.querySelector("[data-petition-form]") || panel.dataset.petitionLoaded) return;
  panel.dataset.petitionLoaded = "true";
  void updatePetition(panel);
}

document.addEventListener("submit", (event) => {
  const form = event.target.closest("[data-petition-form]");
  if (!form) return;
  event.preventDefault();
  const button = form.querySelector("[data-petition-sign]");
  if (button.disabled) return;
  button.disabled = true;
  void updatePetition(form.closest("[data-raise-voice]"), new FormData(form));
});

loadPetition();
new MutationObserver(loadPetition).observe(document.body, { childList: true, subtree: true });
