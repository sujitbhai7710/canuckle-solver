const { chromium } = require('playwright');
const fs = require('fs');

async function analyzeCanuckle() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Store network requests
  const networkRequests = [];
  const apiResponses = [];

  // Listen for all network requests
  page.on('request', request => {
    networkRequests.push({
      url: request.url(),
      method: request.method(),
      resourceType: request.resourceType(),
      headers: request.headers()
    });
  });

  // Listen for responses
  page.on('response', async response => {
    const url = response.url();
    const status = response.status();
    
    // Capture API responses and JSON data
    if (response.headers()['content-type']?.includes('json') || 
        url.includes('api') || 
        url.includes('data') ||
        url.includes('answer') ||
        url.includes('word') ||
        url.includes('game') ||
        url.includes('.json')) {
      try {
        const body = await response.text();
        apiResponses.push({
          url,
          status,
          contentType: response.headers()['content-type'],
          body: body.substring(0, 10000) // Limit body size
        });
      } catch (e) {
        // Some responses can't be read
      }
    }
  });

  console.log('Navigating to canucklegame.ca...');
  
  try {
    await page.goto('https://www.canucklegame.ca/', { 
      waitUntil: 'domcontentloaded',
      timeout: 60000 
    });

    // Wait for the page to load more
    await page.waitForTimeout(5000);

    // Get page content
    const htmlContent = await page.content();
    
    // Get all scripts on the page
    const scripts = await page.evaluate(() => {
      const scriptElements = Array.from(document.querySelectorAll('script'));
      return scriptElements.map(s => ({
        src: s.src,
        content: s.innerHTML.substring(0, 5000)
      }));
    });

    // Get page title and other meta
    const pageInfo = await page.evaluate(() => {
      return {
        title: document.title,
        meta: Array.from(document.querySelectorAll('meta')).map(m => ({
          name: m.name || m.property,
          content: m.content
        }))
      };
    });

    // Try to find any data in localStorage or window objects
    const pageData = await page.evaluate(() => {
      // Check localStorage
      let localStorageData = {};
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          localStorageData[key] = localStorage.getItem(key);
        }
      } catch (e) {}

      // Check for game-related global variables
      const windowKeys = Object.keys(window).filter(k => 
        k.toLowerCase().includes('game') ||
        k.toLowerCase().includes('word') ||
        k.toLowerCase().includes('answer') ||
        k.toLowerCase().includes('data') ||
        k.toLowerCase().includes('canuckle') ||
        k.toLowerCase().includes('puzzle')
      );

      const windowData = {};
      windowKeys.forEach(k => {
        try {
          windowData[k] = typeof window[k] === 'object' ? JSON.stringify(window[k]).substring(0, 5000) : String(window[k]).substring(0, 5000);
        } catch (e) {}
      });

      // Try to find any global variables with common game patterns
      const patterns = ['answers', 'words', 'solutions', 'puzzles', 'dailyWord', 'targetWord', 'secretWord'];
      const foundPatterns = {};
      patterns.forEach(p => {
        if (window[p]) {
          try {
            foundPatterns[p] = String(window[p]).substring(0, 1000);
          } catch (e) {}
        }
      });

      return { localStorageData, windowData, windowKeys, foundPatterns };
    });

    // Save all collected data
    const analysisData = {
      timestamp: new Date().toISOString(),
      pageInfo,
      networkRequests,
      apiResponses,
      scripts,
      pageData,
      htmlContent: htmlContent.substring(0, 100000)
    };

    // Save to file
    fs.writeFileSync('/home/z/my-project/canuckle-analysis.json', JSON.stringify(analysisData, null, 2));
    
    console.log('\n=== ANALYSIS COMPLETE ===');
    console.log('Network requests captured:', networkRequests.length);
    console.log('API responses captured:', apiResponses.length);
    console.log('Scripts found:', scripts.length);
    
    console.log('\n=== ALL NETWORK REQUESTS ===');
    networkRequests.forEach((r, i) => {
      console.log(`${i+1}. [${r.resourceType}] ${r.method} ${r.url}`);
    });

    console.log('\n=== API RESPONSES ===');
    apiResponses.forEach(r => {
      console.log(`\nURL: ${r.url}`);
      console.log(`Content-Type: ${r.contentType}`);
      console.log(`Body:\n${r.body}`);
      console.log('---');
    });

    console.log('\n=== SCRIPT SOURCES ===');
    scripts.forEach((s, i) => {
      if (s.src) {
        console.log(`${i+1}. ${s.src}`);
      } else if (s.content) {
        console.log(`${i+1}. Inline script: ${s.content.substring(0, 200)}...`);
      }
    });

    console.log('\n=== PAGE INFO ===');
    console.log('Title:', pageInfo.title);
    
    console.log('\n=== LOCAL STORAGE ===');
    for (const [key, value] of Object.entries(pageData.localStorageData)) {
      console.log(`${key}: ${value}`);
    }

    console.log('\n=== WINDOW VARIABLES ===');
    for (const [key, value] of Object.entries(pageData.windowData)) {
      console.log(`${key}: ${value}`);
    }

    console.log('\n=== FOUND PATTERNS ===');
    for (const [key, value] of Object.entries(pageData.foundPatterns)) {
      console.log(`${key}: ${value}`);
    }

    // Save HTML content separately for easier viewing
    fs.writeFileSync('/home/z/my-project/canuckle-page.html', htmlContent);
    console.log('\nHTML saved to canuckle-page.html');

  } catch (error) {
    console.error('Error:', error.message);
    console.error(error.stack);
  }

  await browser.close();
}

analyzeCanuckle();
