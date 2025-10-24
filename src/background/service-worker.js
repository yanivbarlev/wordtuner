// src/background/service-worker.js

import { apiService } from '../api/api-service.js';
import { ERROR_MESSAGES, STORAGE_KEYS } from '../utils/constants.js';
import { setStoredData } from '../utils/storage.js';

console.log('Text Polish Service Worker loaded.');

// Add a listener for when the extension is installed or updated
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Text Polish Extension Installed/Updated.');

  // Create context menu item for text selection
  chrome.contextMenus.create({
    id: 'polishSelectedText',
    title: 'Polish Selected Text with AI',
    contexts: ['selection']
  });

  // Open thank you page only on fresh install (not on updates)
  if (details.reason === 'install') {
    console.log('Extension installed for the first time. Setting up welcome flow...');
    
    // Set flags for welcome flow and pin reminder
    chrome.storage.local.set({ 
      'showPinReminder': true,
      'installationTime': Date.now(),
      'showWelcome': true
    });
    
    // Store conversion tracking data for later use
    chrome.storage.local.set({
      'conversionTrackingPending': true,
      'installTimestamp': Date.now()
    });
    
    console.log('Welcome flow configured. Thank you page will open when user opens extension.');
    
  } else if (details.reason === 'update') {
    console.log('Extension updated from version:', details.previousVersion);
    // You can add update-specific logic here if needed
  }
});

// Function specifically for thank you page pin reminder (full version)
function createPinReminderBubbleForThankYouPage() {
  // Don't show if already exists
  if (document.getElementById('text-polish-pin-bubble')) {
    return;
  }

  // Create the bubble container (full version for thank you page)
  const bubble = document.createElement('div');
  bubble.id = 'text-polish-pin-bubble';
  bubble.innerHTML = `
    <div class="pin-bubble-content">
      <div class="pin-bubble-header">
        <div class="pin-bubble-icon">📌</div>
        <h3>Pin Text Polish for Easy Access!</h3>
        <button class="pin-bubble-close" aria-label="Close">&times;</button>
      </div>
      <div class="pin-bubble-body">
        <p>Get the most out of Text Polish by pinning it to your toolbar:</p>
        <ol>
          <li>Click the <strong>puzzle piece icon</strong> in your browser toolbar</li>
          <li>Find <strong>"Text Polish"</strong> in the list</li>
          <li>Click the <strong>pin icon</strong> next to it</li>
        </ol>
        <div class="pin-bubble-tips">
          <div class="tip">
            <span class="tip-icon">💡</span>
            <span>Highlight any text and right-click to polish it instantly!</span>
          </div>
          <div class="tip">
            <span class="tip-icon">⚡</span>
            <span>Use <strong>Ctrl+Shift+P</strong> to open the extension quickly</span>
          </div>
        </div>
        <button class="pin-bubble-cta">Got it, thanks!</button>
      </div>
    </div>
  `;

  // Add styles (full version)
  const styles = `
    #text-polish-pin-bubble {
      position: fixed;
      top: 20px;
      right: 20px;
      width: 380px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 16px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
      z-index: 10000;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      animation: slideInRight 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
      border: 2px solid rgba(255, 255, 255, 0.2);
    }

    @keyframes slideInRight {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @keyframes slideOutRight {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }

    .pin-bubble-content {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(20px);
      border-radius: 14px;
      margin: 3px;
      overflow: hidden;
    }

    .pin-bubble-header {
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      padding: 16px 20px;
      display: flex;
      align-items: center;
      gap: 12px;
      position: relative;
    }

    .pin-bubble-icon {
      font-size: 24px;
      animation: bounce 2s infinite;
    }

    @keyframes bounce {
      0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
      40% { transform: translateY(-8px); }
      60% { transform: translateY(-4px); }
    }

    .pin-bubble-header h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      flex: 1;
    }

    .pin-bubble-close {
      background: none;
      border: none;
      color: white;
      font-size: 24px;
      cursor: pointer;
      padding: 0;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
    }

    .pin-bubble-close:hover {
      background-color: rgba(255, 255, 255, 0.2);
    }

    .pin-bubble-body {
      padding: 20px;
      color: #333;
    }

    .pin-bubble-body p {
      margin: 0 0 16px 0;
      font-size: 14px;
      line-height: 1.5;
    }

    .pin-bubble-body ol {
      margin: 0 0 20px 0;
      padding-left: 20px;
      font-size: 14px;
      line-height: 1.6;
    }

    .pin-bubble-body li {
      margin-bottom: 8px;
    }

    .pin-bubble-body strong {
      color: #667eea;
      font-weight: 600;
    }

    .pin-bubble-tips {
      background: rgba(102, 126, 234, 0.1);
      border-radius: 8px;
      padding: 16px;
      margin: 16px 0;
    }

    .tip {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
      font-size: 13px;
      line-height: 1.4;
    }

    .tip:last-child {
      margin-bottom: 0;
    }

    .tip-icon {
      font-size: 16px;
      flex-shrink: 0;
    }

    .pin-bubble-cta {
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      width: 100%;
    }

    .pin-bubble-cta:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
    }

    @media (max-width: 480px) {
      #text-polish-pin-bubble {
        width: calc(100vw - 40px);
        right: 20px;
        left: 20px;
      }
    }
  `;

  // Add styles to page
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);

  // Add bubble to page with delay
  setTimeout(() => {
    document.body.appendChild(bubble);

    // Add event listeners
    const closeButton = bubble.querySelector('.pin-bubble-close');
    const ctaButton = bubble.querySelector('.pin-bubble-cta');

    function closeBubble() {
      bubble.style.animation = 'slideOutRight 0.4s ease-in-out';
      setTimeout(() => {
        if (bubble.parentNode) {
          bubble.parentNode.removeChild(bubble);
        }
      }, 400);
    }

    closeButton.addEventListener('click', closeBubble);
    ctaButton.addEventListener('click', closeBubble);

    // Auto-close after 15 seconds
    setTimeout(() => {
      if (bubble.parentNode) {
        closeBubble();
      }
    }, 15000);

    console.log('Text Polish: Pin reminder bubble displayed on local thank you page');
  }, 2000); // 2 second delay
}

// Listen for tab updates to show pin reminder on first page visit
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only proceed if the page has finished loading
  if (changeInfo.status !== 'complete') return;
  
  // Skip chrome:// pages and extension pages
  if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) return;
  
  // Check if we should show the pin reminder
  const result = await chrome.storage.local.get(['showPinReminder', 'installationTime']);
  if (!result.showPinReminder) return;
  
  // Check if installation was recent (within last 5 minutes)
  const timeSinceInstall = Date.now() - (result.installationTime || 0);
  if (timeSinceInstall > 5 * 60 * 1000) {
    // Clear the flag if too much time has passed
    chrome.storage.local.remove(['showPinReminder', 'installationTime']);
    return;
  }
  
  try {
    // Inject the pin reminder script
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      func: showPinReminderBubble,
    });
    
    // Clear the flag so we don't show it again
    chrome.storage.local.remove(['showPinReminder']);
    console.log('Pin reminder bubble injected into page:', tab.url);
    
  } catch (error) {
    console.log('Could not inject pin reminder (probably restricted page):', error.message);
  }
});

// Function to inject into pages for showing pin reminder (compact version)
function showPinReminderBubble() {
  // Don't show if already exists or on thank you page
  if (document.getElementById('text-polish-pin-bubble') || 
      window.location.href.includes('thankyou.html')) {
    return;
  }

  // Create the bubble (compact version for regular pages)
  const bubble = document.createElement('div');
  bubble.id = 'text-polish-pin-bubble';
  bubble.innerHTML = `
    <div class="pin-bubble-content">
      <div class="pin-bubble-header">
        <div class="pin-bubble-icon">📌</div>
        <span>Pin Text Polish!</span>
        <button class="pin-bubble-close">&times;</button>
      </div>
      <div class="pin-bubble-body">
        <p>Click the puzzle piece icon → Find "Text Polish" → Click the pin</p>
        <button class="pin-bubble-cta">Got it!</button>
      </div>
    </div>
  `;

  // Add compact styles
  const styles = `
    #text-polish-pin-bubble {
      position: fixed;
      top: 20px;
      right: 20px;
      width: 280px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      animation: slideInRight 0.5s ease-out;
      border: 2px solid rgba(255, 255, 255, 0.3);
    }

    @keyframes slideInRight {
      from { transform: translateX(300px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }

    .pin-bubble-content {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 10px;
      margin: 2px;
      overflow: hidden;
    }

    .pin-bubble-header {
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 600;
    }

    .pin-bubble-icon {
      font-size: 18px;
      animation: bounce 2s infinite;
    }

    @keyframes bounce {
      0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
      40% { transform: translateY(-6px); }
      60% { transform: translateY(-3px); }
    }

    .pin-bubble-close {
      background: none;
      border: none;
      color: white;
      font-size: 18px;
      cursor: pointer;
      margin-left: auto;
      padding: 4px;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .pin-bubble-close:hover {
      background-color: rgba(255, 255, 255, 0.2);
    }

    .pin-bubble-body {
      padding: 16px;
      color: #333;
    }

    .pin-bubble-body p {
      margin: 0 0 12px 0;
      font-size: 13px;
      line-height: 1.4;
    }

    .pin-bubble-cta {
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      width: 100%;
    }

    .pin-bubble-cta:hover {
      transform: translateY(-1px);
    }

    @media (max-width: 480px) {
      #text-polish-pin-bubble {
        width: calc(100vw - 40px);
        right: 20px;
      }
    }
  `;

  // Add styles
  const styleSheet = document.createElement('style');
  styleSheet.textContent = styles;
  document.head.appendChild(styleSheet);

  // Add to page
  document.body.appendChild(bubble);

  // Add event listeners
  function closeBubble() {
    bubble.style.animation = 'slideInRight 0.3s ease-out reverse';
    setTimeout(() => bubble.remove(), 300);
  }

  bubble.querySelector('.pin-bubble-close').addEventListener('click', closeBubble);
  bubble.querySelector('.pin-bubble-cta').addEventListener('click', closeBubble);

  // Auto-close after 10 seconds
  setTimeout(closeBubble, 10000);
}

// Listener for context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'polishSelectedText' && info.selectionText) {
    await setStoredData({ [STORAGE_KEYS.SELECTED_TEXT_FOR_POPUP]: info.selectionText });
    chrome.action.openPopup();
  }
});

// Listener for messages from popup or content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // Validate message source to ensure it's from our extension's popup or content script
  const isFromExtension = sender.id === chrome.runtime.id;
  const isFromPopup = sender.url && sender.url.startsWith(`chrome-extension://${chrome.runtime.id}/popup/`);
  // For content scripts, sender.tab will be present
  const isFromContentScript = !!sender.tab;

  if (!isFromExtension || (!isFromPopup && !isFromContentScript)) {
    console.warn('Ignoring message from untrusted source:', sender);
    return false; // Ignore message if not from expected source
  }

  // Handle messages, e.g., for text enhancement API calls
  if (request.action === 'enhanceText') {
    const { data: text, style } = request;
    
    apiService.enhanceText(text, style)
      .then(variations => {
        sendResponse({ success: true, variations: variations });
      })
      .catch(error => {
        console.error('API enhancement failed in service worker:', error);
        // Map error to a user-friendly message
        let errorMessage = ERROR_MESSAGES.API_ERROR;
        if (error.message.includes('API key not found')) {
          errorMessage = ERROR_MESSAGES.AUTH_ERROR;
        } else if (error.message.includes('rate limit')) {
          errorMessage = ERROR_MESSAGES.RATE_LIMIT;
        } else if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          errorMessage = ERROR_MESSAGES.NETWORK_ERROR;
        }

        sendResponse({ success: false, error: errorMessage });
      });
    return true; // Indicates that sendResponse will be called asynchronously
  } else if (request.action === 'explainText') {
    const { data: text } = request;
    
    apiService.explainText(text)
      .then(explanation => {
        sendResponse({ success: true, explanation: explanation });
      })
      .catch(error => {
        console.error('API explanation failed in service worker:', error);
        // Map error to a user-friendly message
        let errorMessage = ERROR_MESSAGES.API_ERROR;
        if (error.message.includes('API key not found')) {
          errorMessage = ERROR_MESSAGES.AUTH_ERROR;
        } else if (error.message.includes('rate limit')) {
          errorMessage = ERROR_MESSAGES.RATE_LIMIT;
        } else if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          errorMessage = ERROR_MESSAGES.NETWORK_ERROR;
        }

        sendResponse({ success: false, error: errorMessage });
      });
    return true; // Indicates that sendResponse will be called asynchronously
  } else if (request.action === 'translateText') {
    const { data: text, targetLanguage } = request;
    
    apiService.translateText(text, targetLanguage)
      .then(translation => {
        sendResponse({ success: true, translation: translation });
      })
      .catch(error => {
        console.error('API translation failed in service worker:', error);
        // Map error to a user-friendly message
        let errorMessage = ERROR_MESSAGES.API_ERROR;
        if (error.message.includes('API key not found')) {
          errorMessage = ERROR_MESSAGES.AUTH_ERROR;
        } else if (error.message.includes('rate limit')) {
          errorMessage = ERROR_MESSAGES.RATE_LIMIT;
        } else if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          errorMessage = ERROR_MESSAGES.NETWORK_ERROR;
        }

        sendResponse({ success: false, error: errorMessage });
      });
    return true; // Indicates that sendResponse will be called asynchronously
  } 
});

// Listener for keyboard shortcuts
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'open-popup') {
    chrome.action.openPopup();
  } else if (command === 'enhance-selection') {
    // Get selected text from active tab
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs[0]) {
        const results = await chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          function: () => window.getSelection().toString(),
        });
        const selectedText = results[0]?.result || '';
        
        if (selectedText) {
          await setStoredData({ 
            [STORAGE_KEYS.SELECTED_TEXT_FOR_POPUP]: selectedText,
            [STORAGE_KEYS.ENHANCE_ON_LOAD_FLAG]: true
          });
          chrome.action.openPopup();
        } else {
          // Optionally, open popup without text if nothing is selected
          chrome.action.openPopup();
        }
      }
    });
  }
}); 