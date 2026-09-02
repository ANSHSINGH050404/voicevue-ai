const key = (interviewId) => `voicevue:candidate:${interviewId}`;

export function saveCandidateName(interviewId, name) {
  if (!interviewId || !name || typeof window === "undefined") return;
  try {
    sessionStorage.setItem(key(interviewId), name.trim());
  } catch {
    /* private mode / quota */
  }
}

export function loadCandidateName(interviewId) {
  if (!interviewId || typeof window === "undefined") return "";
  try {
    return sessionStorage.getItem(key(interviewId)) || "";
  } catch {
    return "";
  }
}
