
import { test, expect } from '@playwright/test';

test.describe('Code Editor Tests', () => {
  test('should display file explorer', async ({ page }) => {
    await page.goto('/editor');
    
    // Check file explorer is visible
    await expect(page.locator('text=src')).toBeVisible();
    await expect(page.locator('text=main.ino')).toBeVisible();
    await expect(page.locator('text=sensor.h')).toBeVisible();
  });

  test('should allow file selection and editing', async ({ page }) => {
    await page.goto('/editor');
    
    // Click on a file
    await page.click('text=sensor.h');
    
    // Check that editor toolbar is visible
    await expect(page.locator('button:has-text("Verify")')).toBeVisible();
    await expect(page.locator('button:has-text("Upload")')).toBeVisible();
    await expect(page.locator('button:has-text("Save")')).toBeVisible();
  });

  test('should support project templates', async ({ page }) => {
    await page.goto('/editor');
    
    // Check for new project dropdown
    await expect(page.locator('button:has-text("New Project")')).toBeVisible();
  });

  test('should display device control panel', async ({ page }) => {
    await page.goto('/editor');
    
    // Check device control tabs are present
    await expect(page.locator('text=Serial')).toBeVisible();
    await expect(page.locator('text=BLE')).toBeVisible();
    await expect(page.locator('text=GPIO Pins')).toBeVisible();
  });
});
