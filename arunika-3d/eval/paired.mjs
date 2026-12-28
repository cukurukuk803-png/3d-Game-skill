// Optional offline comparison. Dependency and model are installed separately.
import { execFileSync } from 'node:child_process'
import { getLlama, LlamaChatSession } from 'node-llama-cpp'
import { createHash } from 'node:crypto'
import { readFileSync, createReadStream } from 'node:fs'
const extended = process.argv.includes('--extended')
const cases = extended
  ? JSON.parse(readFileSync('eval/extended.json', 'utf8'))
  : [
      ['Bikin game balapan mobil 3 putaran dengan kamera kejar.', 'racing', 'Kendaraan'],
      ['Buat teka-teki tiga ubin dengan beberapa level.', 'puzzle', 'Level'],
      ['Game akuntansi untuk belajar mengatur inventaris.', 'blank', 'Barang'],
      [
        'Buat game parkour dengan lompatan dan pos penyimpanan.',
        'platformer',
        'Simpanan',
      ],
      [
        'Create an open world with streamed regions and an orbit camera.',
        'open-world',
        'Kamera',
      ],
      ['Buat RPG dengan percakapan bercabang dan misi.', 'rpg', 'Cerita'],
    ]
const modelPath = process.argv[2]
const digest = createHash('sha256')
for await (const chunk of createReadStream(modelPath)) digest.update(chunk)
const modelHash = digest.digest('hex')
const llama = await getLlama({ gpu: false, build: 'never' })
const model = await llama.loadModel({ modelPath })
const cli = (cmd, idea) =>
  JSON.parse(execFileSync('python3', ['-B', 'scripts/arunika.py', cmd, idea]))
const systemPrompt =
  'Choose a 3D game template. Output exactly one label: rpg, platformer, open-world, blank, racing, shooter, puzzle. Use blank for unsupported genres.'
const grammar = process.argv.includes('--enum')
  ? await llama.createGrammar({
      grammar:
        'root ::= "rpg" | "platformer" | "open-world" | "blank" | "racing" | "shooter" | "puzzle"',
    })
  : undefined
const results = []
for (const [idea, expected, topic] of cases) {
  const plan = cli('plan', idea),
    routes = cli('route', idea).routes.map((r) => r.topic)
  const row = { idea, expected, topic, routes }
  for (const condition of ['without', 'with']) {
    const context = await model.createContext({ contextSize: 1024, threads: 2 })
    const chat = new LlamaChatSession({
      contextSequence: context.getSequence(),
      systemPrompt,
    })
    const hint =
      condition === 'with'
        ? '\nArunika plan: ' + plan.preset + '\nModules: ' + routes.join(', ')
        : ''
    const answer = await chat.prompt(idea + hint, {
      grammar,
      temperature: 0,
      seed: 42,
      maxTokens: 14,
    })
    row[condition] = { answer, correct: answer.trim().toLowerCase() === expected }
    await context.dispose()
  }
  if (extended) {
    row.plan = plan.preset
    console.error(results.length + 1, cases.length)
  }
  results.push(row)
}
console.log(
  JSON.stringify(
    {
      modelHash,
      systemPrompt,
      results,
    },
    null,
    2,
  ),
)
await model.dispose()
