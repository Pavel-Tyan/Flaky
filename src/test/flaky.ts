import { expect } from 'vitest'

/**
 * Намеренно нестабильный шаг для демонстрации flaky-тестов.
 *
 * В реальном проекте тест не должен зависеть от случайных значений:
 * нестабильность нужно находить и исправлять. Здесь же она нужна,
 * чтобы Allure и GitHub Actions показали, как выглядят flaky-тесты.
 *
 * FLAKY_FAILURE_RATE = 0.35 означает, что примерно каждый третий
 * запуск такого теста завершается ошибкой.
 */
export const FLAKY_FAILURE_RATE = 0.35

export function simulateFlakyFailure(testName: string): void {
  if (Math.random() < FLAKY_FAILURE_RATE) {
    expect(
      false,
      `Намеренно flaky тест «${testName}» упал в этом запуске. ` +
        'Это имитация нестабильного теста для демонстрации Allure.',
    ).toBe(true)
  }
}
