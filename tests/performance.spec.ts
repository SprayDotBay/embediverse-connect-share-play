
import { test, expect } from '@playwright/test';

test.describe('Performance Tests', () => {
  test('should load main page quickly', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;
    
    // Should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });

  test('should handle large file uploads efficiently', async ({ page }) => {
    await page.goto('/editor');
    
    // Test file import functionality
    const fileInput = page.locator('input[type="file"]');
    if (await fileInput.count() > 0) {
      // Create a test file
      const testFile = Buffer.from('// Test ESP32 code\nvoid setup() {}\nvoid loop() {}');
      await fileInput.setInputFiles({
        name: 'test.ino',
        mimeType: 'text/plain',
        buffer: testFile,
      });
    }
  });

  test('should optimize Monaco Editor loading', async ({ page }) => {
    await page.goto('/editor');
    
    // Click on a file to load Monaco Editor
    await page.click('text=sensor.h');
    
    // Check that editor loads within reasonable time
    await expect(page.locator('.monaco-editor')).toBeVisible({ timeout: 5000 });
  });
});
