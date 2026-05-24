// Tavus persona IDs for the Avatar interview type. The backend creates the
// Tavus conversation server-side using its own TAVUS_API_KEY + persona IDs,
// so the frontend doesn't strictly need these — but exposing them as env vars
// here means we can override per-environment without redeploying the backend.
export const TAVUS_PERSONA_ID_FEMALE =
  process.env.NEXT_PUBLIC_TAVUS_PERSONA_FEMALE_ID ?? ""
export const TAVUS_PERSONA_ID_MALE =
  process.env.NEXT_PUBLIC_TAVUS_PERSONA_MALE_ID ?? ""

export const getTavusPersonaId = (gender: "male" | "female"): string =>
  gender === "male" ? TAVUS_PERSONA_ID_MALE : TAVUS_PERSONA_ID_FEMALE
