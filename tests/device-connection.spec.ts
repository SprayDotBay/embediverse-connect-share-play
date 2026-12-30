
import { test, expect } from '@playwright/test';

test.describe('Device Connection Tests', () => {
  test('should display serial port connection interface', async ({ page }) => {
    await page.goto('/devices');
    
    // Check for serial port selector
    await expect(page.locator('text=Serial Port')).toBeVisible();
    await expect(page.locator('button:has-text("Scan Ports")')).toBeVisible();
  });

  test('should display BLE connection interface', async ({ page }) => {
    await page.goto('/devices');
    
    // Switch to BLE tab
    await page.click('[data-value="ble"]');
    await expect(page.locator('text=BLE')).toBeVisible();
    await expect(page.locator('button:has-text("Scan")')).toBeVisible();
  });

  test('should display GPIO viewer', async ({ page }) => {
    await page.goto('/devices');
    
    // Switch to GPIO tab
    await page.click('[data-value="gpio"]');
    await expect(page.locator('text=GPIO')).toBeVisible();
  });

  test('serial monitor should be functional', async ({ page }) => {
    await page.goto('/devices');
    
    // Check serial monitor is present
    await expect(page.locator('text=Serial Monitor')).toBeVisible();
    await expect(page.locator('input[placeholder*="message"]')).toBeVisible();
    await expect(page.locator('button[aria-label*="Send"]')).toBeVisible();
  });
});
