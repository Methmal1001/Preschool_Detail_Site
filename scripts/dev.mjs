/** Starts the API and the website together. Ctrl+C stops both. */
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const api = process.env.NUXT_API_URL || 'http://localhost:5080'
const answers = () => fetch(`${api}/api/health`).then(() => true, () => false)
const children = []
const start = (command) => {
  const child = spawn(command, { cwd: root, shell: true, stdio: 'inherit' })
  children.push(child)
  child.on('exit', (code) => { if (code) console.error(`Stopped: ${command}`) })
}

if (await answers()) console.log(`The API is already running on ${api}`)
else {
  start('dotnet run --project srs-preschool-backend/Srs.Preschool.Api --launch-profile http')
  for (let i = 0; i < 120 && !await answers(); i++) await new Promise(resolve => setTimeout(resolve, 500))
  if (!await answers()) console.error('The API has not started. Read the messages above. The website starts anyway.')
}
start('npm --prefix srs-preschool-frontend run dev')
process.on('SIGINT', () => children.forEach(child => child.kill('SIGINT')))
