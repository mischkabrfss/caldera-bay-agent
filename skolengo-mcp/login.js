// Connexion à Skolengo (une seule fois). Usage : npm run login
const fs = require('fs')
const path = require('path')
const readline = require('readline/promises')
const { execSync, exec } = require('child_process')
const { Skolengo } = require('scolengo-api')

const CONFIG = path.join(__dirname, 'config.json')
const CALLBACK = 'skoapp-prod://sign-in-callback'
const REG = 'HKCU\\Software\\Classes\\skoapp-prod'
const arg = process.argv[2] || ''

let rl
const ask = async q => {
  rl ??= readline.createInterface({ input: process.stdin, output: process.stdout })
  return (await rl.question(q)).trim()
}
const readCfg = () => (fs.existsSync(CONFIG) ? JSON.parse(fs.readFileSync(CONFIG, 'utf8')) : {})
const win = process.platform === 'win32'

// Le navigateur renvoie ici après la connexion
async function finish (url) {
  const cfg = readCfg()
  if (!cfg.school) throw new Error('Lance d\'abord : npm run login')
  const client = await Skolengo.getOIDClient(cfg.school)
  const tokenSet = await client.callback(CALLBACK, client.callbackParams(url))
  cfg.tokenSet = tokenSet
  fs.writeFileSync(CONFIG, JSON.stringify(cfg, null, 2))
  if (win) try { execSync(`reg delete ${REG} /f`, { stdio: 'ignore' }) } catch {}
  const me = await (await Skolengo.fromConfigObject(cfg)).getUserInfo()
  console.log(`\n✅ Connecté en tant que ${me.firstName} ${me.lastName}. Tu peux fermer cette fenêtre et redémarrer Claude Desktop.`)
}

async function start () {
  const q = await ask('Nom de ton établissement (ex: Lycée Victor Hugo Paris) : ')
  const schools = await Skolengo.searchSchool({ text: q }, 15)
  if (!schools.length) throw new Error('Aucun établissement trouvé.')
  schools.forEach((s, i) => console.log(`${i + 1}. ${s.name} - ${s.city ?? ''}`))
  const school = schools[(parseInt(await ask('Numéro : ')) || 1) - 1]
  fs.writeFileSync(CONFIG, JSON.stringify({ school }, null, 2))

  const url = (await Skolengo.getOIDClient(school)).authorizationUrl()
  if (win) {
    // Le navigateur rendra la main à ce script via le lien skoapp-prod://
    const cmd = `"${process.execPath}" "${__filename}" "%1"`
    execSync(`reg add ${REG} /ve /d "URL:skoapp-prod" /f`, { stdio: 'ignore' })
    execSync(`reg add ${REG} /v "URL Protocol" /d "" /f`, { stdio: 'ignore' })
    execSync(`reg add ${REG}\\shell\\open\\command /ve /d "${cmd.replace(/"/g, '\\"')}" /f`, { stdio: 'ignore' })
    exec(`start "" "${url}"`)
    console.log('\nConnecte-toi dans le navigateur. À la fin, accepte "Ouvrir Node.js" : une fenêtre confirmera la connexion.')
  } else {
    console.log('\nOuvre ce lien, connecte-toi, puis colle ici l\'URL skoapp-prod://... (onglet Réseau des outils dev) :\n' + url)
    await finish(await ask('URL : '))
  }
}

;(arg.startsWith('skoapp-prod:') ? finish(arg) : start())
  .catch(e => console.error('❌', e.message))
  .finally(() => { rl?.close(); if (arg) setTimeout(() => {}, 15000) })
