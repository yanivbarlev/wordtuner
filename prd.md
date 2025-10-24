# Text Polish Chrome Extension - Product Requirements Document

## Product Overview
A Chrome extension that enhances and polishes text using AI APIs, allowing users to improve their writing with various style options.

## Core Features

### 1. User Interface
- **Toolbar Icon**: Extension icon in Chrome toolbar
- **Popup Window**: 
  - Size: 400px width × 500px height
  - Clean, minimal design with clear sections
  - Persistent between uses (maintains state)

### 2. Input Methods
- **Manual Input**: Text area for pasting content
- **Selection Input**: Right-click context menu on selected text
- **No character limit** for input text

### 3. Enhancement Options
- **Dropdown Menu** with options:
  - Polish (default)
  - Formal
  - Casual
  - Concise
  - Elaborate
  - Professional
  - Creative
- **Preference Memory**: Last selected option becomes new default
- Stored in Chrome local storage

### 4. Output Features
- **Multiple Variations**: Display up to 3 variations when available
- **Copy Button**: One-click copy for each variation
- **Loading State**: Show progress during API calls
- **Error Handling**: User-friendly error messages

### 5. Keyboard Shortcuts
- `Ctrl+Shift+P` (Windows) / `Cmd+Shift+P` (Mac): Open extension popup
- `Ctrl+Shift+E` (Windows) / `Cmd+Shift+E` (Mac): Enhance selected text
- `Enter` key: Submit text in popup
- `Ctrl+Enter`: Copy first result

### 6. Technical Architecture
- **Manifest V3** Chrome Extension
- **JavaScript/TypeScript** for logic
- **Vanilla JS** with modern CSS for UI (lightweight approach)
- **Chrome Storage API** for preferences
- **Fetch API** for API communication

### 7. API Integration
- **Primary**: Groq API (free tier)
- **Fallback**: OpenAI API
- **Error Handling**: Graceful degradation if API fails
- **Rate Limiting**: Respect API limits

## User Flow

1. User clicks extension icon or uses keyboard shortcut
2. Popup window appears with:
   - Text input area
   - Style dropdown (showing last used option)
   - "Enhance" button
3. User either:
   - Pastes text into input area
   - Or had text pre-selected on page
4. User selects enhancement style (optional)
5. User clicks "Enhance" or presses Enter
6. Extension shows loading state
7. Results appear with copy buttons
8. User copies desired variation
9. Popup remains open for additional use

## Future Considerations (Phase 2)
- User authentication system
- Usage history and favorites
- Analytics dashboard
- Bulk text processing
- Custom style creation
- Integration with Google Docs/Gmail

---

# Development Task List

## Phase 1: Setup & Foundation (Week 1)

### 1. Project Setup
- [ ] Initialize project structure
- [ ] Set up development environment
- [ ] Create manifest.json (V3)
- [ ] Configure build process (webpack/vite)
- [ ] Set up hot reload for development

### 2. Basic Extension Structure
- [ ] Create background service worker
- [ ] Implement popup HTML structure
- [ ] Set up content script (for text selection)
- [ ] Configure extension permissions
- [ ] Add extension icons (16px, 48px, 128px)

### 3. API Integration Layer
- [ ] Create API service module
- [ ] Implement Groq API integration
- [ ] Add OpenAI API as fallback
- [ ] Create prompt templates for each style
- [ ] Implement error handling and retries

## Phase 2: Core Features (Week 2)

### 4. Popup Interface
- [ ] Design and style popup window
- [ ] Create text input area with placeholder
- [ ] Implement style dropdown
- [ ] Add "Enhance" button
- [ ] Create loading spinner/skeleton
- [ ] Build results display area

### 5. Text Input Handling
- [ ] Implement paste functionality
- [ ] Add context menu for selected text
- [ ] Pass selected text to popup
- [ ] Validate input (empty check)
- [ ] Add character count display

### 6. Enhancement Logic
- [ ] Create enhancement function
- [ ] Implement style-specific prompts
- [ ] Handle API responses
- [ ] Parse and display variations
- [ ] Add copy-to-clipboard functionality

## Phase 3: User Experience (Week 3)

### 7. Preference Management
- [ ] Implement Chrome Storage integration
- [ ] Save last selected style
- [ ] Load saved preferences on startup
- [ ] Add reset to default option

### 8. Keyboard Shortcuts
- [ ] Register keyboard commands in manifest
- [ ] Implement shortcut handlers
- [ ] Add shortcut hints in UI
- [ ] Test cross-platform compatibility

### 9. Polish & Error Handling
- [ ] Add comprehensive error messages
- [ ] Implement rate limit handling
- [ ] Add network error recovery
- [ ] Create timeout handling
- [ ] Add success notifications

## Phase 4: Testing & Deployment (Week 4)

### 10. Testing
- [ ] Unit tests for API service
- [ ] Integration tests for enhancement flow
- [ ] Manual testing on different sites
- [ ] Cross-browser testing (Edge)
- [ ] Performance optimization

### 11. Documentation
- [ ] Create README with setup instructions
- [ ] Document API configuration
- [ ] Add usage examples
- [ ] Create troubleshooting guide

### 12. Deployment
- [ ] Prepare for Chrome Web Store
- [ ] Create promotional images
- [ ] Write store description
- [ ] Submit for review
- [ ] Plan update strategy

## Technical Implementation Details

### API Prompt Templates

```javascript
const prompts = {
  polish: "Improve the following text for clarity and flow:",
  formal: "Rewrite the following text in a formal, professional tone:",
  casual: "Rewrite the following text in a casual, conversational tone:",
  concise: "Make the following text more concise while keeping key points:",
  elaborate: "Expand the following text with more detail and examples:",
  professional: "Rewrite for a business/professional context:",
  creative: "Rewrite the following text in a more creative and engaging way:"
};
```

### Storage Schema

```javascript
{
  lastSelectedStyle: 'polish',
  apiKey: 'encrypted_key',
  totalUsage: 0,
  lastUsed: timestamp
}
```

### Error Codes
- `API_ERROR`: API request failed
- `RATE_LIMIT`: API rate limit exceeded
- `NETWORK_ERROR`: No internet connection
- `INVALID_INPUT`: Empty or invalid text
- `AUTH_ERROR`: Invalid API key

## Success Metrics
- Extension loads in < 200ms
- API response time < 3 seconds
- 95% success rate for enhancements
- Intuitive UI (no documentation needed)
- Works on 95% of websites

## Development Tools Needed
- Chrome/Edge browser (latest)
- VS Code or preferred editor
- Node.js (v18+)
- Git for version control
- Chrome Extension Developer Dashboard account

---

## Appendix A: File Structure

```
text-polish-extension/
├── manifest.json
├── package.json
├── README.md
├── src/
│   ├── background/
│   │   └── service-worker.js
│   ├── content/
│   │   └── content-script.js
│   ├── popup/
│   │   ├── popup.html
│   │   ├── popup.js
│   │   └── popup.css
│   ├── api/
│   │   ├── groq-client.js
│   │   ├── openai-client.js
│   │   └── api-service.js
│   └── utils/
│       ├── storage.js
│       └── constants.js
├── icons/
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
└── dist/
    └── (build output)
```

## Appendix B: Manifest.json Template

```json
{
  "manifest_version": 3,
  "name": "Text Polish - AI Writing Assistant",
  "version": "1.0.0",
  "description": "Enhance and polish your text with AI-powered style options",
  "permissions": [
    "storage",
    "contextMenus",
    "activeTab"
  ],
  "host_permissions": [
    "https://api.groq.com/*",
    "https://api.openai.com/*"
  ],
  "background": {
    "service_worker": "src/background/service-worker.js"
  },
  "action": {
    "default_popup": "src/popup/popup.html",
    "default_icon": {
      "16": "icons/icon-16.png",
      "48": "icons/icon-48.png",
      "128": "icons/icon-128.png"
    }
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["src/content/content-script.js"]
    }
  ],
  "commands": {
    "open-popup": {
      "suggested_key": {
        "default": "Ctrl+Shift+P",
        "mac": "Command+Shift+P"
      },
      "description": "Open Text Polish popup"
    },
    "enhance-selection": {
      "suggested_key": {
        "default": "Ctrl+Shift+E",
        "mac": "Command+Shift+E"
      },
      "description": "Enhance selected text"
    }
  },
  "icons": {
    "16": "icons/icon-16.png",
    "48": "icons/icon-48.png",
    "128": "icons/icon-128.png"
  }
}
```

## Appendix C: API Integration Code Sample

```javascript
// api-service.js
class APIService {
  constructor() {
    this.groqClient = new GroqClient();
    this.openaiClient = new OpenAIClient();
  }

  async enhanceText(text, style = 'polish') {
    try {
      // Try Groq first (free tier)
      return await this.groqClient.enhance(text, style);
    } catch (error) {
      console.warn('Groq API failed, falling back to OpenAI', error);
      
      // Fallback to OpenAI
      try {
        return await this.openaiClient.enhance(text, style);
      } catch (fallbackError) {
        throw new Error('All API services failed');
      }
    }
  }
}

// groq-client.js
class GroqClient {
  constructor() {
    this.baseURL = 'https://api.groq.com/openai/v1';
    this.model = 'mixtral-8x7b-32768';
  }

  async enhance(text, style) {
    const response = await fetch(`${this.baseURL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${await this.getAPIKey()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are a professional writing assistant. Provide 2-3 variations of the enhanced text.'
          },
          {
            role: 'user',
            content: `${prompts[style]} "${text}"`
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.status}`);
    }

    const data = await response.json();
    return this.parseResponse(data);
  }

  parseResponse(data) {
    // Parse and return variations
    const content = data.choices[0].message.content;
    // Split by numbered variations or parse JSON response
    return content.split(/\d+\.\s/).filter(Boolean);
  }

  async getAPIKey() {
    const storage = await chrome.storage.local.get(['groqAPIKey']);
    return storage.groqAPIKey || '';
  }
}
```