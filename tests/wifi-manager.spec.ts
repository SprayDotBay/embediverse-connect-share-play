
import { test, expect } from '@playwright/test';

test.describe('WiFi Manager Tests', () => {
  test('should display WiFi connection interface', async ({ page }) => {
    await page.goto('/wifi');
    
    await expect(page.locator('text=WiFi Manager')).toBeVisible();
    await expect(page.locator('text=Available Networks')).toBeVisible();
    await expect(page.locator('button:has-text("Scan")')).toBeVisible();
  });

  test('should allow network selection', async ({ page }) => {
    await page.goto('/wifi');
    
    // Check for network form
    await expect(page.locator('input[placeholder*="Network name"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('should display portal settings', async ({ page }) => {
    await page.goto('/wifi');
    
    await page.click('text=Portal Settings');
    await expect(page.locator('text=Captive Portal')).toBeVisible();
  });

  test('should show device info tab', async ({ page }) => {
    await page.goto('/wifi');
    
    await page.click('text=Device Info');
    await expect(page.locator('text=Device Information')).toBeVisible();
  });
});
