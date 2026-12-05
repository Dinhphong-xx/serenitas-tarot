// Standalone replacement for the artifact's Hatch SDK `actionFields` macro
// (`actionFields<typeof Actions>()`). In the artifact, FIELDS.* spread the
// field props the SDK generated for each server action's input field onto
// the matching input/textarea. The standalone client needs no SDK props:
// the only prop the spread contributed to these controlled inputs is the
// field's `name` attribute, so each entry is exactly that. Field paths and
// usage sites are unchanged from the artifact's App.tsx.
export const FIELDS = {
  adminVerify: {
    email: { name: "email" },
    code: { name: "code" },
  },
  saveFeedback: {
    text: { name: "text" },
  },
  saveReading: {
    readerName: { name: "readerName" },
    email: { name: "email" },
    question: { name: "question" },
    partnerName: { name: "partnerName" },
  },
} as const;
