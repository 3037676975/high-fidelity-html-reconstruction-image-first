// Publish only the runnable pages. Source sheets, QA reports and Python stay in Git.
import { copyFile, cp, mkdir } from 'node:fs/promises'

await mkdir('dist', { recursive: true })
await copyFile('index.html', 'dist/index.html')
const demos = {
  '案例1': ['index.html', 'style.css', 'assets'],
  '案例2': ['index.html', 'style.css', 'app.js', 'assets', 'compare']
}
for (const [demo, files] of Object.entries(demos)) {
  await mkdir(`dist/${demo}`, { recursive: true })
  for (const file of files) {
    await cp(`${demo}/${file}`, `dist/${demo}/${file}`, { recursive: true })
  }
}
