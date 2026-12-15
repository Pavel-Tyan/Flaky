import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const resultsDir = 'allure-results'

if (!existsSync(resultsDir)) {
  console.error('Allure results directory not found.')
  process.exit(1)
}

const resultFiles = readdirSync(resultsDir).filter((file) =>
  file.endsWith('-result.json'),
)

if (resultFiles.length === 0) {
  console.error('No Allure test results found.')
  process.exit(1)
}

const blockingFailures = []
let quarantinedFailures = 0

for (const file of resultFiles) {
  const result = JSON.parse(readFileSync(join(resultsDir, file), 'utf8'))

  if (result.status !== 'failed' && result.status !== 'broken') {
    continue
  }

  const tags = (result.labels ?? [])
    .filter((label) => label.name === 'tag')
    .map((label) => label.value)

  if (tags.includes('quarantine')) {
    quarantinedFailures += 1
    console.log(`Quarantined failure ignored: ${result.name}`)
    continue
  }

  blockingFailures.push(result)
}

if (quarantinedFailures > 0) {
  console.log(`Quarantined failures ignored: ${quarantinedFailures}`)
}

if (blockingFailures.length === 0) {
  console.log('No blocking test failures.')
  process.exit(0)
}

console.error(`Blocking test failures: ${blockingFailures.length}`)
for (const failure of blockingFailures) {
  console.error(`- ${failure.name}: ${failure.status}`)
}
process.exit(1)
