import * as allure from 'allure-js-commons'

type Severity = 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial'

type Annotation = {
  feature: string
  story: string
  severity: Severity
  flaky?: boolean
  smoke?: boolean
  quarantine?: boolean
}

export async function annotate({
  feature,
  story,
  severity,
  flaky = false,
  smoke = false,
  quarantine = false,
}: Annotation): Promise<void> {
  await allure.epic('Todo List')
  await allure.feature(feature)
  await allure.story(story)
  await allure.severity(severity)

  const tags = ['component', 'ui', flaky ? 'flaky' : 'stable']
  if (smoke) {
    tags.push('smoke')
  }
  if (quarantine) {
    tags.push('quarantine')
  }
  await allure.tags(...tags)
}
