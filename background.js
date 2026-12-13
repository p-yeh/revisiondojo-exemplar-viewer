const EXEMPLAR_RE =
  /^https?:\/\/(?:www\.)?revisiondojo\.com\/(?:ia|ee)\/[^/?#]+\/([^/?#]+)\/?(?:[?#].*)?$/;
const RULESET_ID = "exemplar_redirect";

async function isEnabled() {
  const { enabled = true } = await chrome.storage.local.get("enabled");
  return enabled;
}

async function applyState(enabled) {
  await chrome.declarativeNetRequest.updateEnabledRulesets(
    enabled
      ? { enableRulesetIds: [RULESET_ID] }
      : { disableRulesetIds: [RULESET_ID] }
  );
  await chrome.action.setBadgeText({ text: enabled ? "ON" : "OFF" });
  await chrome.action.setBadgeBackgroundColor({
    color: enabled ? "#16a34a" : "#6b7280",
  });
}

chrome.runtime.onInstalled.addListener(async () => applyState(await isEnabled()));
chrome.runtime.onStartup.addListener(async () => applyState(await isEnabled()));

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && "enabled" in changes) {
    applyState(changes.enabled.newValue !== false);
  }
});

chrome.webNavigation.onHistoryStateUpdated.addListener(
  async ({ tabId, frameId, url }) => {
    if (frameId !== 0) return;
    const match = url.match(EXEMPLAR_RE);
    if (!match || !(await isEnabled())) return;
    chrome.tabs.update(tabId, {
      url: `https://www.revisiondojo.com/admin/exemplars/${match[1]}`,
    });
  },
  { url: [{ hostSuffix: "revisiondojo.com" }] }
);
