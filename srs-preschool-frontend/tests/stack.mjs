/** A complete copy of the system for one test: its own database, API and website. The real database is never touched. */
import { execFile, spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const here = path.dirname(fileURLToPath(import.meta.url))
const backend = path.join(here, '../../srs-preschool-backend')
const project = path.join(backend, 'Srs.Preschool.Api')
const SERVER = process.env.TEST_DB_SERVER || 'ISDU02\\SQLEXPRESS'
const SQLCMD = process.env.SQLCMD || 'C:/Program Files/Microsoft SQL Server/Client SDK/ODBC/170/Tools/Binn/sqlcmd.exe'
const WEBSITE = process.env.SITE_BUILD || path.join(here, '../.output')
let port = Number(process.env.TEST_PORT) || 4400

export const buildApi = () => run('dotnet', ['build', project, '-c', 'Release', '-v', 'q'])

export const sql = async (database, query) => (await run(SQLCMD, ['-S', SERVER, '-E', '-C', '-b', '-I', '-W', '-h', '-1', '-d', database, '-Q', `SET NOCOUNT ON; ${query}`])).stdout.trim()

const answers = async (url) => {
  for (let i = 0; i < 160; i++) {
    if (await fetch(url).then(r => r.ok, () => false)) return
    await new Promise(resolve => setTimeout(resolve, 250))
  }
  throw new Error(`${url} did not start`)
}

export async function startStack(name) {
  const database = `srs_DB_Test_${name}`
  const storage = await mkdtemp(path.join(tmpdir(), 'srs-test-'))
  const drop = () => sql('master', `IF DB_ID('${database}') IS NOT NULL BEGIN ALTER DATABASE [${database}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [${database}]; END`)
  await drop()
  await run('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(backend, 'Scripts/setup.ps1'), '-Server', SERVER, '-Database', database])
  const [apiUrl, base] = [port++, port++].map(p => `http://localhost:${p}`)
  let log = ''
  const start = (command, args, env, cwd) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] })
    for (const stream of [child.stdout, child.stderr]) stream.on('data', (data) => { log += data })
    return child
  }
  const children = [
    start('dotnet', [path.join(project, 'bin/Release/net8.0/Srs.Preschool.Api.dll')], {
      ConnectionStrings__Default: `Server=${SERVER};Database=${database};Trusted_Connection=True;TrustServerCertificate=True`,
      Urls: apiUrl, Storage__Root: storage, RateLimits__Enabled: 'false'
    }, project),
    start(process.execPath, [path.join(WEBSITE, 'server/index.mjs')], { NUXT_API_URL: apiUrl, PORT: base.split(':')[2] })
  ]
  await Promise.all([answers(`${apiUrl}/api/health`), answers(`${base}/robots.txt`)])
  return {
    base, apiUrl, database,
    problems: () => log.split('\n').filter(line => /^\s*(fail|crit):|\[(unhandled|error)/i.test(line) || /Exception:/.test(line)).slice(0, 5),
    async stop() {
      await Promise.all(children.map(child => new Promise((resolve) => { if (child.exitCode !== null) resolve(); else { child.on('exit', resolve); child.kill() } })))
      await drop()
      await rm(storage, { recursive: true, force: true })
    }
  }
}
