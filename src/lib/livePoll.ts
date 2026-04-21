export const PARTICIPANT_KEY = "live_poll_participant_id";

export function getParticipantId(): string {
  let id = localStorage.getItem(PARTICIPANT_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(PARTICIPANT_KEY, id);
  }
  return id;
}

export function generateJoinCode(): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export const POLL_TYPE_LABELS: Record<string, string> = {
  mc: "Multiple Choice",
  wordcloud: "Word Cloud",
  rating: "Star Rating",
  text: "Open Text",
  quiz: "Quiz",
  ranking: "Ranking",
};

export function getAudienceUrl(joinCode: string): string {
  return `${window.location.origin}/poll/${joinCode}`;
}
