/** Çevirisi eksik metinleri listeler: node tools/check-i18n.mjs */
import fs from 'node:fs'
const dict = JSON.parse(fs.readFileSync('src/app/dict.json', 'utf8'))
const ex = fs.readFileSync('src/app/extra.ts', 'utf8')
const have = new Set([...Object.keys(dict), ...[...ex.matchAll(/^\s*(?:'((?:[^'\\]|\\.)*)'|([\p{L}]+)):/gmu)].map((m) => m[1] ?? m[2])])
const out = new Set()
const files = [...fs.readdirSync('src/app').filter((f) => /\.tsx?$/.test(f) && !/^(extra|share)/.test(f)).map((f) => 'src/app/' + f), 'src/shell/InfoPanel.tsx']
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8').replace(/^\s*\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '')
  for (const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) {
    const x = m[1]
    if (have.has(x) || !/\p{L}{2}/u.test(x)) continue
    if (/[ğışçöüİĞŞÇÖÜ’₺{]/.test(x) && !/[<\[]|--|^#|\$\{/.test(x)) out.add(x)
    else if (/^\p{Lu}\p{L}+( \p{Ll}+)*[.?:]?$/u.test(x)) out.add(x)
  }
}
console.log([...out].join('\n') || 'Eksik çeviri yok')
