// Half-finished posters survive closing the tab. Stored per template, in this browser only.
const key = (templateId) => `pocklington-posters:draft:${templateId}`;

export function loadDraft(templateId) {
  try {
    return JSON.parse(localStorage.getItem(key(templateId)) || 'null');
  } catch {
    return null;
  }
}

export function saveDraft(templateId, data) {
  try {
    // Uploaded photos and cut-outs are blob: URLs that die with the tab, so they aren't saved.
    const { photo, cutout, ...rest } = data;
    localStorage.setItem(key(templateId), JSON.stringify(rest));
  } catch {
    /* storage full or blocked: drafts are a convenience, ignore */
  }
}

export function clearDraft(templateId) {
  try {
    localStorage.removeItem(key(templateId));
  } catch {
    /* ignore */
  }
}
