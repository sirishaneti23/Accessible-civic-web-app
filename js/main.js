// --- DOM elements ---
const contrastToggle = document.getElementById("contrast-toggle");
const protanopiaToggle = document.getElementById("protanopia-toggle");
const dyslexiaToggle = document.getElementById("dyslexia-toggle");
const fontUp = document.getElementById("font-up");
const fontDown = document.getElementById("font-down");
const body = document.body;

const navLinks = document.querySelectorAll("nav a");
const pages = document.querySelectorAll(".page");
const breadcrumbText = document.getElementById("current-section");

const complaintForm = document.getElementById("complaint-form");
const complaintMessage = document.getElementById("complaint-message");

const checkStatusBtn = document.getElementById("check-status");
const statusDisplay = document.getElementById("status-display");

const viewServicesBtn = document.getElementById("view-services");
const serviceButtons = document.querySelectorAll(".card button[data-service]");

const voiceBtn = document.getElementById("voice-btn");
const voiceStatus = document.getElementById("voice-status");

// --- Announce changes (for screen readers) ---
function announceChange(msg) {
  let announcer = document.getElementById("announcer");
  if (!announcer) {
    announcer = document.createElement("div");
    announcer.id = "announcer";
    announcer.setAttribute("aria-live", "polite");
    announcer.style.cssText =
      "position: absolute; left: -10000px; top: auto; width: 1px; height: 1px; overflow: hidden;";
    document.body.appendChild(announcer);
  }
  announcer.textContent = msg;
}

// --- Font size steps (14 → 16 → 18 → 20 → 22 → 24) ---
const fontSizes = [14, 16, 18, 20, 22, 24];
let currentFontSizeIndex = 1;

function updateFontSize() {
  const size = fontSizes[currentFontSizeIndex] + "px";
  body.style.fontSize = size;
  announceChange(`Font size changed to ${fontSizes[currentFontSizeIndex]} pixels.`);
}

fontUp.addEventListener("click", () => {
  if (currentFontSizeIndex < fontSizes.length - 1) {
    currentFontSizeIndex++;
  }
  updateFontSize();
});

fontDown.addEventListener("click", () => {
  if (currentFontSizeIndex > 0) {
    currentFontSizeIndex--;
  }
  updateFontSize();
});

// --- High contrast (white‑on‑black, fully visible) ---
contrastToggle.addEventListener("click", () => {
  const isHigh = body.getAttribute("data-contrast") === "high";
  body.setAttribute("data-contrast", isHigh ? "" : "high");
  contrastToggle.setAttribute("aria-pressed", !isHigh);
  announceChange(isHigh ? "High contrast is off." : "High contrast is on.");
});

// --- ONE color‑blind mode: protanopia (red‑green deficiency) --
protanopiaToggle.addEventListener("click", () => {
  const isProtanopia = body.classList.contains("color-protanopia");
  body.classList.toggle("color-protanopia");
  protanopiaToggle.setAttribute("aria-pressed", !isProtanopia);
  announceChange(isProtanopia ? "Protanopia mode off." : "Protanopia mode on.");
});

// --- Dyslexia‑friendly font ---
dyslexiaToggle.addEventListener("click", () => {
  const isDyslexia = body.classList.contains("dyslexia");
  body.classList.toggle("dyslexia");
  dyslexiaToggle.setAttribute("aria-pressed", !isDyslexia);
  announceChange(isDyslexia ? "Dyslexia‑friendly font is off." : "Dyslexia‑friendly font is on.");
});

// --- Page navigation + breadcrumb ---
function showPage(id) {
  pages.forEach(page => {
    page.classList.add("hidden");
  });
  const targetPage = document.getElementById(id);
  if (targetPage) {
    targetPage.classList.remove("hidden");
    updateBreadcrumb(id);
  }
}

function updateBreadcrumb(id) {
  const labels = {
    home: "Home",
    services: "Services",
    complaints: "Complaints",
    status: "Check Status",
    faq: "FAQ",
    contact: "Contact",
    help: "Help",
    accessibility: "Accessibility",
  };
  const label = labels[id] || "Unknown section";
  breadcrumbText.textContent = label;
  announceChange(`Now on ${label} page.`);
}

navLinks.forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    const target = link.getAttribute("href").substring(1);
    showPage(target);
  });
});

// --- “View Services” button opens Services page ---
viewServicesBtn.addEventListener("click", () => {
  showPage("services");
});

// --- “Raise Request” buttons open Complaints page ---
serviceButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const service = btn.getAttribute("data-service");
    const select = document.getElementById("type");
    if (select && service !== "others") {
      select.value = service;
    }
    showPage("complaints");
  });
});

// --- Complaint form handling ---
complaintForm.addEventListener("submit", e => {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const area = document.getElementById("area").value.trim();
  const type = document.getElementById("type").value;
  const desc = document.getElementById("description").value.trim();

  if (!name || !phone || !area || !type || !desc) {
    complaintMessage.textContent = "Please fill in all required fields.";
    complaintMessage.classList.remove("success");
    complaintMessage.classList.add("error");
    complaintMessage.classList.remove("hidden");
    announceChange("Error: some fields are missing.");
    return;
  }

  const complaintId = `HYD-${Date.now()}`;
  complaintMessage.textContent =
    `Complaint submitted successfully. Your complaint ID is: ${complaintId}.`;
  complaintMessage.classList.remove("error");
  complaintMessage.classList.add("success");
  complaintMessage.classList.remove("hidden");
  announceChange("Your complaint has been submitted.");

  complaintForm.reset();

  // Auto‑fill status and go to Status page
  document.getElementById("complaint-id").value = complaintId;
  showPage("status");
  updateBreadcrumb("status");
});

// Clear message when focus enters form fields
["name", "phone", "area", "description"].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("focus", () => {
      complaintMessage.classList.add("hidden");
    });
  }
});

// --- Status checker ---
checkStatusBtn.addEventListener("click", () => {
  const id = document.getElementById("complaint-id").value.trim();
  if (!id) {
    statusDisplay.innerHTML = "<p>Please enter a complaint ID.</p>";
    return;
  }
  const status = Math.random() > 0.5 ? "Resolved" : "In Progress";
  statusDisplay.innerHTML = `
    <p><strong>Complaint ID:</strong> ${id}</p>
    <p><strong>Status:</strong> ${status}</p>
  `;
  announceChange(`Status: ${status} for complaint ${id}.`);
});

// --- Voice navigation ---
let recognition;

if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();

  recognition.lang = 'en-IN';          // Indian English
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onstart = () => {
    voiceStatus.textContent = "Voice listening… speak now.";
    voiceBtn.setAttribute("aria-pressed", "true");
    announceChange("Voice control is now listening.");
  };

  recognition.onerror = (event) => {
    voiceStatus.textContent = `Error: ${event.error}`;
    announceChange(`Voice error: ${event.error}.`);
  };

  recognition.onend = () => {
    voiceStatus.textContent = "Voice listening stopped.";
    voiceBtn.setAttribute("aria-pressed", "false");
  };

  recognition.onresult = (event) => {
    const result = event.results[event.results.length - 1][0].transcript.trim();
    const lower = result.toLowerCase();

    voiceStatus.textContent = `You said: "${result}"`;

    // Page navigation
    if (["home", "go home", "open home"].some(cmd => lower.includes(cmd))) {
      showPage("home");
    } else if (["services", "open services"].some(cmd => lower.includes(cmd))) {
      showPage("services");
    } else if (["complaints", "open complaints"].some(cmd => lower.includes(cmd))) {
      showPage("complaints");
    } else if (["status", "check status"].some(cmd => lower.includes(cmd))) {
      showPage("status");
    } else if (["faq", "open faq"].some(cmd => lower.includes(cmd))) {
      showPage("faq");
    } else if (["contact", "open contact"].some(cmd => lower.includes(cmd))) {
      showPage("contact");
    } else if (["help", "open help"].some(cmd => lower.includes(cmd))) {
      showPage("help");
    } else if (["accessibility", "accessibility statement"].some(cmd => lower.includes(cmd))) {
      showPage("accessibility");
    }

    // Font size
    else if (["increas", "more", "bigger"].some(cmd => lower.includes(cmd)) && lower.includes("font")) {
      fontUp.click();
    } else if (["decreas", "less", "smaller"].some(cmd => lower.includes(cmd)) && lower.includes("font")) {
      fontDown.click();
    }

    // Dyslexia
    else if (lower.includes("dyslexia") && (lower.includes("on") || lower.includes("off"))) {
      if (lower.includes("on")) {
        if (!body.classList.contains("dyslexia")) dyslexiaToggle.click();
      } else if (lower.includes("off")) {
        if (body.classList.contains("dyslexia")) dyslexiaToggle.click();
      }
    }

    // One color‑blind mode (protanopia)
    else if (lower.includes("color") && lower.includes("protanopia")) {
      if (!body.classList.contains("color-protanopia")) protanopiaToggle.click();
    }

    // High contrast
    else if (["high contrast", "switch contrast", "dark mode"].some(cmd => lower.includes(cmd))) {
      contrastToggle.click();
    }

    // Help
    else if (lower.includes("what can i say")) {
      voiceStatus.textContent += " → Try: 'Open services', 'Submit complaint', 'Check status', 'Increase font', 'Dyslexia on', 'Color blind protanopia', 'High contrast'.";
      announceChange("You can say: open services, submit complaint, check status, increase font, dyslexia on, color blind protanopia, high contrast.");
    }

    // Unknown command
    else {
      voiceStatus.textContent += " → No matching command.";
    }
  };

} else {
  voiceStatus.textContent = "Voice control not supported in this browser.";
  voiceBtn.disabled = true;
}

// Voice button toggle
voiceBtn.addEventListener("click", () => {
  const isActive = voiceBtn.getAttribute("aria-pressed") === "true";
  if (isActive) {
    recognition.stop();
  } else {
    try {
      recognition.start();
    } catch (err) {
      voiceStatus.textContent = "Could not start voice recognition: " + err.message;
      announceChange(`Could not start voice recognition: ${err.message}.`);
    }
  }
});