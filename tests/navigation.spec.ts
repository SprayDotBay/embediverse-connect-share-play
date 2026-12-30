
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Navigation Tests', () => {
  test('should navigate to all main pages', async ({ page }) => {
    await page.goto('/');
    
    // Test Dashboard
    await expect(page.locator('h1')).toContainText('Dashboard');
    
    // Test Code Editor navigation
    await page.click('[href="/editor"]');
    await expect(page.locator('h1')).toContainText('Code Editor');
    
    // Test Devices page
    await page.click('[href="/devices"]');
    await expect(page.locator('h1')).toContainText('Devices');
    
    // Test WiFi Manager
    await page.click('[href="/wifi"]');
    await expect(page.locator('[class*="CardTitle"]')).toContainText('WiFi Manager');
    
    // Test Data Visualization
    await page.click('[href="/data"]');
    await expect(page.locator('h1')).toContainText('Data Visualization');
  });

  test('mobile navigation should work', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Test mobile menu toggle
    await page.click('button[aria-label="Toggle sidebar"]');
    await expect(page.locator('[data-sidebar="sidebar"]')).toBeVisible();
  });

  test('should pass accessibility checks', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });
});
