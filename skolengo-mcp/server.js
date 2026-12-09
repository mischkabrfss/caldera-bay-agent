// Serveur MCP Skolengo pour Claude Desktop
const fs = require('fs')
const path = require('path')
const { z } = require('zod')
const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js')
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js')
const { Skolengo } = require('scolengo-api')

const CONFIG = path.join(__dirname, 'config.json')
const day = (offset = 0) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10)
const text = s => (s || '').replace(/<br\s*\/?>|<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').trim()
const out = data => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 1) }] })

async function user () {
  if (!fs.existsSync(CONFIG)) throw new Error('Pas connecté : lance "npm run login" dans le dossier skolengo-mcp.')
  const cfg = JSON.parse(fs.readFileSync(CONFIG, 'utf8'))
  return Skolengo.fromConfigObject(cfg, {
    onTokenRefresh: tokenSet => fs.writeFileSync(CONFIG, JSON.stringify({ ...cfg, tokenSet }, null, 2))
  })
}

const server = new McpServer({ name: 'skolengo', version: '1.0.0' })
const range = {
  debut: z.string().optional().describe('Date de début YYYY-MM-DD (défaut : aujourd\'hui)'),
  fin: z.string().optional().describe('Date de fin YYYY-MM-DD (défaut : dans 14 jours)')
}

server.tool('devoirs', 'Liste les devoirs à faire sur Skolengo (matière, consigne, date, fait ou non).', range,
  async ({ debut = day(), fin = day(14) }) => {
    const u = await user()
    const hw = await u.getHomeworkAssignments(undefined, debut, fin, 100)
    return out(hw.sort((a, b) => (a.dueDateTime || '').localeCompare(b.dueDateTime || '')).map(h => ({
      id: h.id, pour: h.dueDateTime, matiere: h.subject?.label, titre: h.title, consigne: text(h.html), fait: h.done
    })))
  })

server.tool('emploi_du_temps', 'Emploi du temps Skolengo (cours, salles, annulations).', range,
  async ({ debut = day(), fin = day(6) }) => {
    const u = await user()
    const ag = await u.getAgenda(undefined, debut, fin, 50)
    return out(ag.map(d => ({
      date: d.date,
      cours: (d.lessons || []).map(l => ({ debut: l.startDateTime, fin: l.endDateTime, matiere: l.subject?.label || l.title, salle: l.location, annule: l.canceled }))
    })))
  })

server.tool('marquer_devoir', 'Marque un devoir comme fait (ou non fait) sur Skolengo.',
  { id: z.string().describe('id du devoir (donné par l\'outil devoirs)'), fait: z.boolean().default(true) },
  async ({ id, fait }) => {
    const u = await user()
    await u.patchHomeworkAssignment(undefined, id, { done: fait })
    return out({ ok: true, id, fait })
  })

server.connect(new StdioServerTransport())
