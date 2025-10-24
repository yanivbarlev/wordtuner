import { getStoredData } from '../utils/storage.js';
import { API_PROMPT_TEMPLATES, API_TIMEOUT_MS } from '../utils/constants.js';

/**
 * @class OpenAIClient
 * @description Handles communication with the OpenAI API for text enhancement.
 */
export class OpenAIClient {
  constructor() {
    this.baseURL = 'https://api.openai.com/v1';
    this.model = 'gpt-3.5-turbo'; // A common default model
  }

  /**
   * Enhances text using the OpenAI API.
   * @param {string} text - The text to be enhanced.
   * @param {string} style - The desired enhancement style.
   * @returns {Promise<string[]>} A promise that resolves to an array of enhanced text variations.
   * @throws {Error} If the API request fails or returns an invalid response.
   */
  async enhance(text, style) {
    const apiKey = await getStoredData('openaiAPIKey');
    if (!apiKey) {
      throw new Error('OpenAI API key not found. Please configure it in settings.');
    }

    const prompt = API_PROMPT_TEMPLATES[style] || API_PROMPT_TEMPLATES.polish;

    const options = {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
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
            content: `${prompt} "${text}"`
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    };

    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const response = await fetch(`${this.baseURL}/chat/completions`, options);

        if (!response.ok) {
          console.error(`OpenAI API enhancement failed with status: ${response.status} - ${response.statusText}`);

          if (response.status === 429) {
            console.warn('OpenAI API rate limit exceeded. Retrying...');
            attempt++;
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000)); // Exponential backoff
            continue;
          }
          throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        return this.parseResponse(data);
      } catch (error) {
        attempt++;
        if (attempt === maxRetries) {
          console.error(`OpenAI API enhancement failed after ${maxRetries} attempts:`, error);
          throw error; // Rethrow after max retries
        }
        console.warn(`Attempt ${attempt} failed: ${error.message}. Retrying...`);
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000)); // Exponential backoff
      }
    }
    throw new Error('Failed to get a response from OpenAI API after multiple retries.');
  }

  /**
   * Explains text using the OpenAI API in simple, easy-to-understand terms.
   * @param {string} text - The text to be explained.
   * @returns {Promise<string>} A promise that resolves to a simple explanation.
   * @throws {Error} If the API request fails or returns an invalid response.
   */
  async explain(text) {
    const apiKey = await getStoredData('openaiAPIKey');
    if (!apiKey) {
      throw new Error('OpenAI API key not found. Please configure it in settings.');
    }

    const options = {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that explains complex text in simple, easy-to-understand terms. Your goal is to break down difficult concepts, jargon, or confusing language into clear explanations that anyone can understand. Provide a concise but comprehensive explanation without being condescending. Focus on clarity and accessibility. Structure your response with clear paragraphs, use line breaks between different points, and consider using bullet points or numbered lists when appropriate to organize information clearly.'
          },
          {
            role: 'user',
            content: `Please explain this text in simple, easy-to-understand terms: "${text}"`
          }
        ],
        temperature: 0.3,
        max_tokens: 500
      })
    };

    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const response = await fetch(`${this.baseURL}/chat/completions`, options);

        if (!response.ok) {
          console.error(`OpenAI API explanation failed with status: ${response.status} - ${response.statusText}`);

          if (response.status === 429) {
            console.warn('OpenAI API rate limit exceeded. Retrying...');
            attempt++;
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const explanation = data.choices[0]?.message?.content?.trim();
        
        if (!explanation) {
          throw new Error('Invalid response format from OpenAI API: explanation missing.');
        }

        console.log('OpenAI API Explanation:', explanation);
        return explanation;
      } catch (error) {
        attempt++;
        if (attempt === maxRetries) {
          console.error(`OpenAI API explanation failed after ${maxRetries} attempts:`, error);
          throw error;
        }
        console.warn(`Attempt ${attempt} failed: ${error.message}. Retrying...`);
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
    throw new Error('Failed to get an explanation from OpenAI API after multiple retries.');
  }

  /**
   * Parses the response from the OpenAI API.
   * @param {object} data - The raw JSON response from the API.
   * @returns {string[]} An array of text variations (up to 3).
   * @throws {Error} If the response content is missing.
   */
  parseResponse(data) {
    const content = data.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Invalid response format from OpenAI API: content missing.');
    }

    // Split by potential variation delimiters (e.g., numbered lists, double newlines)
    let variations = content.split(/\n\s*\d+\.\s*|\n\n+/).map(s => s.trim()).filter(Boolean);

    // If few variations found, try splitting by single newlines more aggressively
    if (variations.length < 2 && content.includes('\n')) {
      variations = content.split(/\n+/).map(s => s.trim()).filter(Boolean);
    }

    // Clean up variations (remove leading bullet points/numbers if still present from simpler splits)
    variations = variations.map(v => v.replace(/^[-*]\s*|^\d+\.\s*/, '').trim());

    // Ensure a maximum of 3 unique variations, and no empty strings
    const uniqueVariations = Array.from(new Set(variations)).filter(Boolean);
    return uniqueVariations.slice(0, 3);
  }

  async testConnection(apiKey) {
    if (!apiKey) return false;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

    try {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'user',
              content: 'Hello'
            }
          ],
          max_tokens: 1 // Minimal tokens for a quick test
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      // A 2xx status indicates success. 401 (Unauthorized) indicates invalid key.
      if (!response.ok) {
        console.error(`OpenAI API test connection failed with status: ${response.status} - ${response.statusText}`);
      }
      return response.ok;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        console.warn('OpenAI API test connection timed out.');
      }
      console.error('OpenAI API test connection failed due to network or other error:', error);
      return false;
    }
  }

  /**
   * Translates text using the OpenAI API to the specified target language.
   * @param {string} text - The text to be translated.
   * @param {string} targetLanguage - The target language for translation.
   * @returns {Promise<string>} A promise that resolves to the translated text.
   * @throws {Error} If the API request fails or returns an invalid response.
   */
  async translate(text, targetLanguage) {
    const apiKey = await getStoredData('openaiAPIKey');
    if (!apiKey) {
      throw new Error('OpenAI API key not found. Please configure it in settings.');
    }

    const options = {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: `You are a professional translator. Translate the given text accurately to ${targetLanguage}. Maintain the original meaning, tone, and style as much as possible. Only provide the translation without any additional explanations or comments.`
          },
          {
            role: 'user',
            content: `Translate this text to ${targetLanguage}: "${text}"`
          }
        ],
        temperature: 0.3,
        max_tokens: 1000
      })
    };

    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const response = await fetch(`${this.baseURL}/chat/completions`, options);

        if (!response.ok) {
          console.error(`OpenAI API translation failed with status: ${response.status} - ${response.statusText}`);

          if (response.status === 429) {
            console.warn('OpenAI API rate limit exceeded. Retrying...');
            attempt++;
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const translation = data.choices[0]?.message?.content?.trim();
        
        if (!translation) {
          throw new Error('Invalid response format from OpenAI API: translation missing.');
        }

        console.log('OpenAI API Translation:', translation);
        return translation;
      } catch (error) {
        attempt++;
        if (attempt === maxRetries) {
          console.error(`OpenAI API translation failed after ${maxRetries} attempts:`, error);
          throw error;
        }
        console.warn(`Attempt ${attempt} failed: ${error.message}. Retrying...`);
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
    throw new Error('Failed to get a translation from OpenAI API after multiple retries.');
  }
} 