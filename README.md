# Text Polish - AI Writing Assistant

A Chrome extension that enhances and polishes your text with AI-powered style options. Transform your writing with multiple enhancement styles, translations, and explanations.

## Features

✨ **Text Enhancement** - Polish your text with 7 different AI-powered styles:
- Polish - General improvements for clarity and flow
- Formal - Professional and business tone
- Casual - Conversational and friendly
- Concise - Shorter, more direct version
- Elaborate - Detailed with more examples
- Professional - Business context appropriate
- Creative - Engaging and imaginative

🌐 **Translation** - Translate text to 35+ languages

📝 **Explanation** - Get simple explanations of complex text

⚡ **Quick Access** - Right-click context menu and keyboard shortcuts

## Installation

### From Chrome Web Store
1. Visit the [Chrome Web Store listing](https://chrome.google.com/webstore) (link coming soon)
2. Click "Add to Chrome"
3. Start using Text Polish!

### From Source
1. Clone this repository
   ```bash
   git clone https://github.com/yanivdll/wordtuner.git
   cd wordtuner
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Build the extension
   ```bash
   npm run build
   ```

4. Load in Chrome
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## Usage

### Basic Usage
1. Click the Text Polish icon in your Chrome toolbar
2. Paste or type your text
3. Choose an enhancement style
4. Click "Enhance" to get 3 variations

### Context Menu
1. Select any text on a webpage
2. Right-click and choose "Polish Selected Text with AI"
3. The extension popup will open with your text ready

### Keyboard Shortcuts
- `Ctrl+Shift+P` (Windows/Linux) or `Cmd+Shift+P` (Mac) - Open popup
- `Ctrl+Shift+E` (Windows/Linux) or `Cmd+Shift+E` (Mac) - Enhance selected text
- `Enter` - Quick enhance in popup
- `Ctrl+Enter` - Copy first result

## Development

### Setup
```bash
npm install
```

### Build
```bash
npm run build
```

### Watch mode (auto-rebuild on changes)
```bash
npm run watch
```

### Project Structure
```
wordtuner/
├── src/
│   ├── api/           # API clients (Groq, OpenAI)
│   ├── background/    # Service worker
│   ├── content/       # Content scripts
│   ├── popup/         # Extension popup UI
│   ├── options/       # Settings page
│   └── utils/         # Utility functions
├── icons/             # Extension icons
├── manifest.json      # Chrome extension manifest
└── webpack.config.js  # Build configuration
```

## Technologies

- **AI Models**: Groq (Llama 3.3 70B), OpenAI (fallback)
- **Build**: Webpack 5
- **Browser**: Chrome Manifest V3
- **Languages**: JavaScript (ES6+)

## Privacy & Security

- API keys are stored locally in Chrome's encrypted storage
- No data is sent to any third-party servers except AI providers
- All API calls use HTTPS
- No tracking or analytics
- Open source and transparent

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Support

- Report issues: [GitHub Issues](https://github.com/yanivdll/wordtuner/issues)
- Website: [upingi.com](https://upingi.com)

## Changelog

### Version 1.0.3 (Current)
- Fixed API model compatibility issue
- Updated to Llama 3.3 70B model
- Improved message handling
- Enhanced error messages

### Version 1.0.2
- Security improvements
- Enhanced Safe Browsing compliance

### Version 1.0.1
- Initial Chrome Web Store release
- Basic text enhancement features
- Multiple style options
- Translation support

## Acknowledgments

- Powered by [Groq](https://groq.com) for fast AI inference
- Icons from [Lucide](https://lucide.dev)
