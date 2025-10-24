/**
 * @module constants
 * @description Defines constants used throughout the extension, such as API prompt templates.
 */

export const API_PROMPT_TEMPLATES = {
  polish: "Improve the following text for clarity and flow:",
  formal: "Rewrite the following text in a formal, professional tone:",
  casual: "Rewrite the following text in a casual, conversational tone:",
  concise: "Make the following text more concise while keeping key points:",
  elaborate: "Expand the following text with more detail and examples:",
  professional: "Rewrite for a business/professional context:",
  creative: "Rewrite the following text in a more creative and engaging way:"
};

export const ERROR_MESSAGES = {
  API_ERROR: 'An error occurred with the AI service. Please try again.',
  RATE_LIMIT: 'You have exceeded the API rate limit. Please wait and try again.',
  NETWORK_ERROR: 'No internet connection. Please check your network and try again.',
  INVALID_INPUT: 'Please enter some text to enhance.',
  AUTH_ERROR: 'API key is missing or invalid. Please configure your API key in the extension settings.',
  EXTENSION_COMMUNICATION_ERROR: 'Could not communicate with extension service. Please try again.'
};

// Other potential constants like default popup size, storage keys, etc.
export const POPUP_DIMENSIONS = {
  width: 400,
  height: 500
};

export const STORAGE_KEYS = {
  LAST_SELECTED_STYLE: 'lastSelectedStyle',
  LAST_SELECTED_LANGUAGE: 'lastSelectedLanguage',
  GROQ_API_KEY: 'groqAPIKey',
  OPENAI_API_KEY: 'openaiAPIKey',
  TOTAL_USAGE: 'totalUsage',
  LAST_USED_TIMESTAMP: 'lastUsed',
  SELECTED_TEXT_FOR_POPUP: 'selectedTextForPopup',
  ENHANCE_ON_LOAD_FLAG: 'enhanceOnLoadFlag',
  SHOW_WELCOME: 'showWelcome',
  CONVERSION_TRACKING_PENDING: 'conversionTrackingPending',
  INSTALLATION_TIME: 'installationTime'
};

// Security utilities for API key obfuscation
const OBFUSCATION_KEY = 'WordTuner2024Secure';

/**
 * Deobfuscates a string using XOR cipher with Base64 decoding
 * @param {string} obfuscatedText - The obfuscated text to decode
 * @returns {string} - The original text
 */
export function deobfuscateString(obfuscatedText) {
  try {
    const decoded = atob(obfuscatedText);
    let result = '';
    for (let i = 0; i < decoded.length; i++) {
      result += String.fromCharCode(decoded.charCodeAt(i) ^ OBFUSCATION_KEY.charCodeAt(i % OBFUSCATION_KEY.length));
    }
    return result;
  } catch (error) {
    console.error('Failed to deobfuscate string:', error);
    return '';
  }
}

// IMPORTANT: This is an obfuscated API key for production use.
// Users can still override this by setting their own key in settings.
export const OBFUSCATED_DEVELOPER_KEY = 'MBwZOyQ2HBIbQXF8ZjUzDAQ1DRs9RQ01IikBC1ADdG0aMTY9JxMiCzcmOgU5C0dgA2VDIAsrOTg=';

export const TEXT_TRUNCATION_LIMIT = 200; // Limit for displaying text variations in preview

export const CACHE_EXPIRY_TIME_MS = 3600000; // 1 hour in milliseconds for API response cache

export const API_TIMEOUT_MS = 30000; // 30 seconds for API request timeout 