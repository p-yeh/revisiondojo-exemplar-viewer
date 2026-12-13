const toggle = document.getElementById("toggle");
const status = document.getElementById("status");

function render(enabled) {
  toggle.checked = enabled;
  status.textContent = enabled ? "Functionality enabled" : "Functionality disabled";
}

chrome.storage.local.get("enabled").then(({ enabled = true }) => render(enabled));

toggle.addEventListener("change", () => {
  render(toggle.checked);
  chrome.storage.local.set({ enabled: toggle.checked });
});
