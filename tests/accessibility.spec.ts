
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility Tests for ADHD/Learning-Different Users', () => {
  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/');
    
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').all();
    expect(headings.length).toBeGreaterThan(0);
    
    // Check that h1 exists and is unique
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBe(1);
  });

  test('should support keyboard navigation', async ({ page }) => {
    await page.goto('/');
    
    // Test tab navigation
    await page.keyboard.press('Tab');
    const focusedElement = await page.locator(':focus');
    await expect(focusedElement).toBeVisible();
  });

  test('should have sufficient color contrast', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should support reduced motion preferences', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    
    // Check that animations are reduced or disabled
    const animatedElements = await page.locator('[class*="animate-"]').all();
    for (const element of animatedElements) {
      const styles = await element.evaluate(el => getComputedStyle(el));
      // Check for reduced animation duration or no animation
      expect(styles.animationDuration === '0s' || styles.animationDuration === '0.01s').toBeTruthy();
    }
  });

  test('should have clear focus indicators', async ({ page }) => {
    await page.goto('/');
    
    const interactiveElements = await page.locator('button, a, input, select, textarea').all();
    for (const element of interactiveElements) {
      await element.focus();
      const focusStyles = await element.evaluate(el => {
        const styles = getComputedStyle(el);
        return {
          outline: styles.outline,
          boxShadow: styles.boxShadow,
        };
      });
      
      // Check that there's a visible focus indicator
      expect(focusStyles.outline !== 'none' || focusStyles.boxShadow !== 'none').toBeTruthy();
    }
  });
});
