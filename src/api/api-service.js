// src/api/api-service.js

import { GroqClient } from './groq-client.js';
import { OpenAIClient } from './openai-client.js';
import { getCachedData, setCachedData } from '../utils/storage.js';
import { CACHE_EXPIRY_TIME_MS } from '../utils/constants.js';

/**
 * Converts a Unicode string to base64 encoding safely
 * @param {string} str - The string to encode
 * @returns {string} Base64 encoded string
 */
function unicodeToBase64(str) {
  // First convert the string to UTF-8 bytes
  const utf8Bytes = new TextEncoder().encode(str);
  // Convert bytes to binary string
  let binaryString = '';
  for (const byte of utf8Bytes) {
    binaryString += String.fromCharCode(byte);
  }
  // Now safely use btoa on the binary string
  return btoa(binaryString);
}

/**
 * @class APIService
 * @description Manages API integrations for text enhancement, with Groq as primary and OpenAI as fallback.
 */
class APIService {
  constructor() {
    this.groqClient = new GroqClient();
    this.openaiClient = new OpenAIClient();
  }

  /**
   * Enhances the given text using the selected style.
   * Tries Groq API first, then falls back to OpenAI if Groq fails.
   * Implements a caching mechanism for API responses.
   * @param {string} text - The text to enhance.
   * @param {string} style - The enhancement style (e.g., 'polish', 'formal').
   * @returns {Promise<string[]>} A promise that resolves with an array of enhanced text variations.
   * @throws {Error} If all API services fail.
   */
  async enhanceText(text, style = 'polish') {
    const cacheKey = `cache_${unicodeToBase64(text)}_${style}`;

    // 1. Try to retrieve from cache first
    const cachedResponse = await getCachedData(cacheKey, CACHE_EXPIRY_TIME_MS);
    if (cachedResponse) {
      console.log('Returning cached response.');
      return cachedResponse;
    }

    let response = null;
    try {
      // Try Groq first (free tier)
      response = await this.groqClient.enhance(text, style);
    } catch (error) {
      console.warn('Groq API failed, falling back to OpenAI', error);
      // Log the error for debugging, but don't rethrow yet
    }

    if (response && response.length > 0) {
        await setCachedData(cacheKey, response);
        return response;
    }

    // Fallback to OpenAI if Groq failed or returned no valid response
    try {
      response = await this.openaiClient.enhance(text, style);
      if (response && response.length > 0) {
        await setCachedData(cacheKey, response);
        return response;
      }
    } catch (fallbackError) {
      console.error('All API services failed:', fallbackError);
      throw new Error('All API services failed to enhance text.');
    }
    
    throw new Error('No valid response from any API service.');
  }

  /**
   * Explains the given text in simple, easy-to-understand terms.
   * Tries Groq API first, then falls back to OpenAI if Groq fails.
   * Implements a caching mechanism for API responses.
   * @param {string} text - The text to .
   * @returns {Promise<string>} A promise that resolves with a simple explanation.
   * @throws {Error} If all API services fail.
   */
  async explainText(text) {
    const cacheKey = `explain_${unicodeToBase64(text)}`;

    // 1. Try to retrieve from cache first
    const cachedResponse = await getCachedData(cacheKey, CACHE_EXPIRY_TIME_MS);
    if (cachedResponse) {
      console.log('Returning cached explanation.');
      return cachedResponse;
    }

    let response = null;
    try {
      // Try Groq first (free tier)
      response = await this.groqClient.explain(text);
    } catch (error) {
      console.warn('Groq API failed for explanation, falling back to OpenAI', error);
      // Log the error for debugging, but don't rethrow yet
    }

    if (response && response.length > 0) {
        await setCachedData(cacheKey, response);
        return response;
    }

    // Fallback to OpenAI if Groq failed or returned no valid response
    try {
      response = await this.openaiClient.explain(text);
      if (response && response.length > 0) {
        await setCachedData(cacheKey, response);
        return response;
      }
    } catch (fallbackError) {
      console.error('All API services failed for explanation:', fallbackError);
      throw new Error('All API services failed to explain text.');
    }
    
    throw new Error('No valid explanation response from any API service.');
  }

  /**
   * Translates the given text to the target language.
   * Tries Groq API first, then falls back to OpenAI if Groq fails.
   * Implements a caching mechanism for API responses.
   * @param {string} text - The text to translate.
   * @param {string} targetLanguage - The target language for translation.
   * @returns {Promise<string>} A promise that resolves with the translated text.
   * @throws {Error} If all API services fail.
   */
  async translateText(text, targetLanguage) {
    const cacheKey = `translate_${unicodeToBase64(text)}_${targetLanguage}`;

    // 1. Try to retrieve from cache first
    const cachedResponse = await getCachedData(cacheKey, CACHE_EXPIRY_TIME_MS);
    if (cachedResponse) {
      console.log('Returning cached translation.');
      return cachedResponse;
    }

    let response = null;
    try {
      // Try Groq first (free tier)
      response = await this.groqClient.translate(text, targetLanguage);
    } catch (error) {
      console.warn('Groq API failed for translation, falling back to OpenAI', error);
      // Log the error for debugging, but don't rethrow yet
    }

    if (response && response.length > 0) {
        await setCachedData(cacheKey, response);
        return response;
    }

    // Fallback to OpenAI if Groq failed or returned no valid response
    try {
      response = await this.openaiClient.translate(text, targetLanguage);
      if (response && response.length > 0) {
        await setCachedData(cacheKey, response);
        return response;
      }
    } catch (fallbackError) {
      console.error('All API services failed for translation:', fallbackError);
      throw new Error('All API services failed to translate text.');
    }
    
    throw new Error('No valid translation response from any API service.');
  }
}

export const apiService = new APIService(); 