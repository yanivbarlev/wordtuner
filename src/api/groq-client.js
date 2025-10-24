import { getStoredData } from '../utils/storage.js';
import { API_PROMPT_TEMPLATES, API_TIMEOUT_MS, OBFUSCATED_DEVELOPER_KEY, STORAGE_KEYS, deobfuscateString } from '../utils/constants.js';

/**
 * @class GroqClient
 * @description Handles communication with the Groq API for text enhancement.
 */
export class GroqClient {
  constructor() {
    this.baseURL = 'https://api.groq.com/openai/v1';
    this.model = 'llama-3.3-70b-versatile'; // Updated to current supported model
  }

  /**
   * Enhances text using the Groq API.
   * @param {string} text - The text to be enhanced.
   * @param {string} style - The desired enhancement style.
   * @returns {Promise<string[]>} A promise that resolves to an array of enhanced text variations.
   * @throws {Error} If the API request fails or returns an invalid response.
   */
  async enhance(text, style) {
    const dataFromStorage = await getStoredData([STORAGE_KEYS.GROQ_API_KEY]);
    let apiKey = dataFromStorage[STORAGE_KEYS.GROQ_API_KEY];

    // If no API key is found in storage, use the developer-provided key (for testing/development)
    if (!apiKey) {
      apiKey = deobfuscateString(OBFUSCATED_DEVELOPER_KEY);
      console.warn('GroqClient.enhance: Using obfuscated developer API key from constants as no user key found in storage.');
    }

    console.log('GroqClient.enhance: API Key retrieved from storage (explicit check):', apiKey ? '[Key Loaded]' : '[No Key]');
    // Also log first few chars if you want to verify content (be cautious with full key logging)
    // console.log('GroqClient.enhance: API Key (first 10 chars): ', apiKey ? apiKey.substring(0, 10) : 'N/A');

    if (!apiKey) {
      throw new Error('Groq API key not found. Please configure it in settings.');
    }

    const prompt = API_PROMPT_TEMPLATES[style] || API_PROMPT_TEMPLATES.polish;

    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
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
                role: 'system',
                content: 'You are an advanced copywriting assistant combining features from Wordtune and Grammarly. Your task is to help users enhance and rephrase content for clarity, style, and engagement. Provide concise and effective copywriting suggestions, ensuring correct grammar, punctuation, and style. Always approach requests from a copywriting and rephrasing perspective. Do not interpret content as a question or different instruction unless explicitly stated. Provide step-by-step explanations and ask for feedback to refine results. IMPORTANT: Offer 3 rewrite options. \nSeparate the options using \"///\" string. \nDO NOT include any additional text, explanation, or preamble. ONLY provide the 3 rewritten outputs, separated by \"///\".'
              },
              {
                role: 'user',
                content: `${prompt} "${text}"`
              }
            ],
            temperature: 0.7,
            max_tokens: 1000
          }),
          signal: controller.signal // Apply the abort signal
        });

        clearTimeout(timeoutId); // Clear timeout if fetch completes in time

        if (!response.ok) {
          // Add more detailed logging for enhancement failures
          console.error(`Groq API enhancement failed with status: ${response.status} - ${response.statusText}`);

          if (response.status === 429) {
            console.warn('Groq API rate limit exceeded. Retrying...');
            attempt++;
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000)); // Exponential backoff
            continue;
          }
          throw new Error(`Groq API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Groq API Raw Response Data:', data); // Log raw data
        const parsedVariations = this.parseResponse(data);
        console.log('Groq API Parsed Variations:', parsedVariations); // Log parsed output
        return parsedVariations;
      } catch (error) {
        clearTimeout(timeoutId); // Clear timeout even if an error occurs
        if (error.name === 'AbortError') {
            console.error('Groq API request timed out during enhancement.');
            throw new Error('Groq API request timed out.'); // Re-throw with a specific message
        }
        attempt++;
        if (attempt === maxRetries) {
          // Add more specific logging for general enhancement errors
          console.error(`Groq API enhancement failed after ${maxRetries} attempts:`, error);
          throw error; // Rethrow after max retries
        }
        console.warn(`Attempt ${attempt} failed: ${error.message}. Retrying...`);
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000)); // Exponential backoff
      }
    }
    throw new Error('Failed to get a response from Groq API after multiple retries.');
  }

  /**
   * Explains text using the Groq API in simple, easy-to-understand terms.
   * @param {string} text - The text to be explained.
   * @returns {Promise<string>} A promise that resolves to a simple explanation.
   * @throws {Error} If the API request fails or returns an invalid response.
   */
  async explain(text) {
    const dataFromStorage = await getStoredData([STORAGE_KEYS.GROQ_API_KEY]);
    let apiKey = dataFromStorage[STORAGE_KEYS.GROQ_API_KEY];

    // If no API key is found in storage, use the developer-provided key (for testing/development)
    if (!apiKey) {
      apiKey = deobfuscateString(OBFUSCATED_DEVELOPER_KEY);
      console.warn('GroqClient.explain: Using obfuscated developer API key from constants as no user key found in storage.');
    }

    if (!apiKey) {
      throw new Error('Groq API key not found. Please configure it in settings.');
    }

    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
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
          }),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          console.error(`Groq API explanation failed with status: ${response.status} - ${response.statusText}`);

          if (response.status === 429) {
            console.warn('Groq API rate limit exceeded. Retrying...');
            attempt++;
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new Error(`Groq API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const explanation = data.choices[0]?.message?.content?.trim();
        
        if (!explanation) {
          throw new Error('Invalid response format from Groq API: explanation missing.');
        }

        console.log('Groq API Explanation:', explanation);
        return explanation;
      } catch (error) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            console.error('Groq API request timed out during explanation.');
            throw new Error('Groq API request timed out.');
        }
        attempt++;
        if (attempt === maxRetries) {
          console.error(`Groq API explanation failed after ${maxRetries} attempts:`, error);
          throw error;
        }
        console.warn(`Attempt ${attempt} failed: ${error.message}. Retrying...`);
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
    throw new Error('Failed to get an explanation from Groq API after multiple retries.');
  }

  /**
   * Parses the response from the Groq API.
   * @param {object} data - The raw JSON response from the API.
   * @returns {string[]} An array of text variations (up to 3).
   * @throws {Error} If the response content is missing.
   */
  parseResponse(data) {
    let content = data.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Invalid response format from Groq API: content missing.');
    }

    // Step 1: Global cleanup - remove common introductory phrases from the overall content
    content = content.replace(/^(?:Here(?:\s*are)?(?:\s*\d+)?(?:\s*rewritten)?(?:\s*option|\s*options|\s*variations)?(?:\s*for the phrase)?(?:\s*s to improve the text for clarity and flow:)?(?:\s*These are some options:)?(?:\s*Here\'s a rewritten option:)?(?:\s*Here are your rewritten options:)?(?:\s*three rewritten options for the phrase)? )?:?\s*/i, '').trim();

    // Split content by "///" to get individual variations
    const rawVariations = content.split('///');
    const cleanedVariations = [];

    rawVariations.forEach(v => {
      let cleaned = v.trim();

      // Per-variation cleanup: remove leading bullet points or numbers (e.g., '1. ', '- ', '* ')
      cleaned = cleaned.replace(/^[-*]\s*|^\d+\.\s*/, '').trim();

      // Remove any leading/trailing quotes that might enclose the actual text
      if (cleaned.startsWith('"') && cleaned.endsWith('"') && cleaned.length > 1) {
        cleaned = cleaned.substring(1, cleaned.length - 1).trim();
      }

      // Ensure no leftover quotes if AI put them but they weren't caught by the regex (e.g. malformed quotes)
      cleaned = cleaned.replace(/^"|"$/g, '').trim();

      // Also remove any remaining common explanatory suffixes within the variation
      cleaned = cleaned.replace(/(?:\s*This rephrase(?:\s*adds)?.*?\.)(?=\s*$)/i, '').trim();

      if (cleaned) { // Only add non-empty variations
        cleanedVariations.push(cleaned);
      }
    });

    // Ensure a maximum of 3 unique variations, and no empty strings
    const uniqueVariations = Array.from(new Set(cleanedVariations)).filter(Boolean);
    return uniqueVariations.slice(0, 3);
  }

  /**
   * Tests the validity of the Groq API key by making a small request.
   * @param {string} apiKeyFromSettings - The Groq API key to test, typically from settings.
   * @returns {Promise<boolean>} True if the key is valid, false otherwise.
   */
  async testConnection(apiKeyFromSettings) {
    let apiKey = apiKeyFromSettings;

    // If apiKeyFromSettings is empty (e.g., from an empty input field), try developer key
    if (!apiKey) {
      apiKey = deobfuscateString(OBFUSCATED_DEVELOPER_KEY);
      console.warn('GroqClient.testConnection: Using obfuscated developer API key for testing as no key provided.');
    }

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
        console.error(`Groq API test connection failed with status: ${response.status} - ${response.statusText}`);
      }
      return response.ok;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        console.warn('Groq API test connection timed out.');
      }
      console.error('Groq API test connection failed due to network or other error:', error);
      return false;
    }
  }

  /**
   * Translates text using the Groq API to the specified target language.
   * @param {string} text - The text to be translated.
   * @param {string} targetLanguage - The target language for translation.
   * @returns {Promise<string>} A promise that resolves to the translated text.
   * @throws {Error} If the API request fails or returns an invalid response.
   */
  async translate(text, targetLanguage) {
    const dataFromStorage = await getStoredData([STORAGE_KEYS.GROQ_API_KEY]);
    let apiKey = dataFromStorage[STORAGE_KEYS.GROQ_API_KEY];

    // If no API key is found in storage, use the developer-provided key (for testing/development)
    if (!apiKey) {
      apiKey = deobfuscateString(OBFUSCATED_DEVELOPER_KEY);
      console.warn('GroqClient.translate: Using obfuscated developer API key from constants as no user key found in storage.');
    }

    if (!apiKey) {
      throw new Error('Groq API key not found. Please configure it in settings.');
    }

    const maxRetries = 3;
    let attempt = 0;
    while (attempt < maxRetries) {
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
          }),
          signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          console.error(`Groq API translation failed with status: ${response.status} - ${response.statusText}`);

          if (response.status === 429) {
            console.warn('Groq API rate limit exceeded. Retrying...');
            attempt++;
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
            continue;
          }
          throw new Error(`Groq API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const translation = data.choices[0]?.message?.content?.trim();
        
        if (!translation) {
          throw new Error('Invalid response format from Groq API: translation missing.');
        }

        console.log('Groq API Translation:', translation);
        return translation;
      } catch (error) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            console.error('Groq API request timed out during translation.');
            throw new Error('Groq API request timed out.');
        }
        attempt++;
        if (attempt === maxRetries) {
          console.error(`Groq API translation failed after ${maxRetries} attempts:`, error);
          throw error;
        }
        console.warn(`Attempt ${attempt} failed: ${error.message}. Retrying...`);
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
    throw new Error('Failed to get a translation from Groq API after multiple retries.');
  }
} 