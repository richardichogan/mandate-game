// Offline content-generation tooling for Mandate. NOT bundled into the Vite app —
// this is a standalone Node script that talks to an Azure AI Foundry chat-completions
// endpoint to assist with generating flavour text/content offline.
//
// Usage:
//   node --env-file=.env scripts/generate-content.mjs
//
// Requires a populated .env (copy .env.example to .env and fill in real values).
// Never commit .env — it is gitignored, but double-check before committing.
// (--env-file requires Node 20.6+; use a manual env loader or `dotenv` if on an older Node.)
//
// This file is illustrative only. It is not invoked anywhere in the running game,
// and no API call has been made or tested as part of writing it (no credentials
// were available — the previous key for this service was exposed earlier in this
// project's history and must be rotated by the user before this script can be used).

const {
  FOUNDRY_PROJECT_ENDPOINT,
  FOUNDRY_API_KEY,
  FOUNDRY_MODEL_DEPLOYMENT_NAME
} = process.env

const API_VERSION = '2024-06-01'

async function generateContent(promptText) {
  if (!FOUNDRY_PROJECT_ENDPOINT || !FOUNDRY_API_KEY || !FOUNDRY_MODEL_DEPLOYMENT_NAME) {
    throw new Error('Missing FOUNDRY_PROJECT_ENDPOINT, FOUNDRY_API_KEY, or FOUNDRY_MODEL_DEPLOYMENT_NAME in environment.')
  }

  const url = `${FOUNDRY_PROJECT_ENDPOINT}/openai/deployments/${FOUNDRY_MODEL_DEPLOYMENT_NAME}/chat/completions?api-version=${API_VERSION}`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': FOUNDRY_API_KEY
    },
    body: JSON.stringify({
      messages: [{ role: 'user', content: promptText }]
    })
  })

  if (!response.ok) {
    throw new Error(`Foundry request failed: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

async function main() {
  const promptText = process.argv.slice(2).join(' ') || 'Write a short, satirical UK political event card title.'
  const result = await generateContent(promptText)
  console.log(JSON.stringify(result, null, 2))
}

main().catch((err) => {
  console.error(err.message)
  process.exitCode = 1
})
