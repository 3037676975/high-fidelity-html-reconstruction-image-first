// Keep the static site independent of the Python tools and generated reports.
import { copyFile, cp, mkdir } from 'node:fs/promises'

const demo = '案例1'
await mkdir(`dist/${demo}`, { recursive: true })
await copyFile('index.html', 'dist/index.html')
for (const name of ['index.html', 'style.css', 'assets']) {
  await cp(`${demo}/${name}`, `dist/${demo}/${name}`, { recursive: true })
}
