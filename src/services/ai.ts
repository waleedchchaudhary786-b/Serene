/** Whether the companion's replies are written by an AI model (Cloudflare Workers AI, see SETUP.md). Off unless the address of
    Serene's server function is set. The words about privacy and "who am I talking to" follow this, so they are always true. */
export const AI_ON = !!import.meta.env.VITE_COMPANION_ENDPOINT
