import { getStoredData, setStoredData, removeStoredData } from '../utils/storage.js';
import { STORAGE_KEYS, ERROR_MESSAGES } from '../utils/constants.js';
import { GroqClient } from '../api/groq-client.js';
import { OpenAIClient } from '../api/openai-client.js';

document.addEventListener('DOMContentLoaded', async () => {
    const groqApiKeyInput = document.getElementById('groqApiKey');
    const openaiApiKeyInput = document.getElementById('openaiApiKey');
    const saveButton = document.getElementById('saveButton');
    const statusMessage = document.getElementById('statusMessage');
    const resetButton = document.getElementById('resetButton');

    const groqClient = new GroqClient();
    const openaiClient = new OpenAIClient();

    // Load saved API keys when the options page opens
    const storedKeys = await getStoredData([STORAGE_KEYS.GROQ_API_KEY, STORAGE_KEYS.OPENAI_API_KEY]);
    if (storedKeys[STORAGE_KEYS.GROQ_API_KEY]) {
        groqApiKeyInput.value = storedKeys[STORAGE_KEYS.GROQ_API_KEY];
    }
    if (storedKeys[STORAGE_KEYS.OPENAI_API_KEY]) {
        openaiApiKeyInput.value = storedKeys[STORAGE_KEYS.OPENAI_API_KEY];
    }

    // Save API keys when the save button is clicked
    saveButton.addEventListener('click', async () => {
        const groqKey = groqApiKeyInput.value.trim();
        const openAiKey = openaiApiKeyInput.value.trim();

        const itemsToSave = {};
        if (groqKey) {
            itemsToSave[STORAGE_KEYS.GROQ_API_KEY] = groqKey;
        } else {
            // Optionally clear if empty
            await setStoredData({ [STORAGE_KEYS.GROQ_API_KEY]: '' }); 
        }
        if (openAiKey) {
            itemsToSave[STORAGE_KEYS.OPENAI_API_KEY] = openAiKey;
        } else {
            // Optionally clear if empty
            await setStoredData({ [STORAGE_KEYS.OPENAI_API_KEY]: '' });
        }

        if (Object.keys(itemsToSave).length > 0) {
            await setStoredData(itemsToSave);
            displayStatusMessage('Saving API Keys...', 'info');

            let groqValid = true;
            let openaiValid = true;
            let overallMessage = 'API Keys saved.';

            if (groqKey) {
                groqValid = await groqClient.testConnection(groqKey);
                if (!groqValid) {
                    overallMessage += ' Groq key invalid.';
                }
            }

            if (openAiKey) {
                openaiValid = await openaiClient.testConnection(openAiKey);
                if (!openaiValid) {
                    overallMessage += ' OpenAI key invalid.';
                }
            }

            if (groqValid && openaiValid) {
                displayStatusMessage(overallMessage, 'success');
            } else {
                displayStatusMessage(overallMessage, 'error');
            }

        } else {
            displayStatusMessage('No API keys to save.', 'error');
        }
    });

    // Reset to Default functionality
    resetButton.addEventListener('click', async () => {
        await removeStoredData([STORAGE_KEYS.GROQ_API_KEY, STORAGE_KEYS.OPENAI_API_KEY, STORAGE_KEYS.LAST_SELECTED_STYLE]);
        groqApiKeyInput.value = '';
        openaiApiKeyInput.value = '';
        displayStatusMessage('Settings reset to default!', 'success');
    });

    /**
     * Displays a status message to the user.
     * @param {string} message - The message to display.
     * @param {string} type - The type of message ('success', 'error', 'info').
     */
    function displayStatusMessage(message, type) {
        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type}`;
        setTimeout(() => {
            statusMessage.textContent = '';
            statusMessage.className = 'status-message';
        }, 3000);
    }
}); 