// src/popup/popup.js

import { getStoredData, setStoredData, removeStoredData } from '../utils/storage.js';
import { STORAGE_KEYS, ERROR_MESSAGES, TEXT_TRUNCATION_LIMIT } from '../utils/constants.js';

// Helper function to truncate text for display
function truncateText(text, limit) {
    if (text.length > limit) {
        return text.substring(0, limit) + '...';
    }
    return text;
}

document.addEventListener('DOMContentLoaded', async () => {
    const inputText = document.getElementById('inputText');
    const styleSelect = document.getElementById('styleSelect');
    const languageSelect = document.getElementById('languageSelect');
    const enhanceButton = document.getElementById('enhanceButton');
    const explainButton = document.getElementById('explainButton');
    const translateButton = document.getElementById('translateButton');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const resultsArea = document.getElementById('resultsArea');
    const explanationArea = document.getElementById('explanationArea');
    const translationArea = document.getElementById('translationArea');
    const charCountDisplay = document.getElementById('charCount');
    const optionsLink = document.getElementById('optionsLink');
    const statusMessageArea = document.getElementById('statusMessageArea');

    // Function to update character count
    function updateCharCount() {
        const count = inputText.value.length;
        charCountDisplay.textContent = `${count} characters`;
    }

    // Initial count update
    updateCharCount();

    // Load last selected style, language, and pre-filled text from storage
    const storedData = await getStoredData([
        STORAGE_KEYS.LAST_SELECTED_STYLE, 
        STORAGE_KEYS.LAST_SELECTED_LANGUAGE,
        STORAGE_KEYS.SELECTED_TEXT_FOR_POPUP, 
        STORAGE_KEYS.ENHANCE_ON_LOAD_FLAG
    ]);
    
    if (storedData[STORAGE_KEYS.LAST_SELECTED_STYLE]) {
        styleSelect.value = storedData[STORAGE_KEYS.LAST_SELECTED_STYLE];
    }

    if (storedData[STORAGE_KEYS.LAST_SELECTED_LANGUAGE]) {
        languageSelect.value = storedData[STORAGE_KEYS.LAST_SELECTED_LANGUAGE];
    }

    if (storedData[STORAGE_KEYS.SELECTED_TEXT_FOR_POPUP]) {
        inputText.value = storedData[STORAGE_KEYS.SELECTED_TEXT_FOR_POPUP];
        updateCharCount(); // Update count for pre-filled text
        // Clear the stored text immediately after use
        await removeStoredData(STORAGE_KEYS.SELECTED_TEXT_FOR_POPUP);

        if (storedData[STORAGE_KEYS.ENHANCE_ON_LOAD_FLAG]) {
            await removeStoredData(STORAGE_KEYS.ENHANCE_ON_LOAD_FLAG); // Clear the flag
            enhanceText(); // Trigger enhancement if flag is set
        }
    }

    // Event listener for input to update character count
    inputText.addEventListener('input', updateCharCount);

    // Event listeners for buttons
    enhanceButton.addEventListener('click', enhanceText);
    explainButton.addEventListener('click', explainText);
    translateButton.addEventListener('click', translateText);

    // Event listener for language selection to save preference
    languageSelect.addEventListener('change', async () => {
        await setStoredData({ [STORAGE_KEYS.LAST_SELECTED_LANGUAGE]: languageSelect.value });
    });

    // Event listener for Options link
    optionsLink.addEventListener('click', (event) => {
        event.preventDefault();
        chrome.runtime.openOptionsPage();
    });

    // Event listener for Enter key in textarea
    inputText.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault(); // Prevent new line
            enhanceText();
        } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { // Ctrl+Enter or Cmd+Enter
            event.preventDefault();
            const firstCopyButton = document.querySelector('.copy-button');
            if (firstCopyButton) {
                firstCopyButton.click(); // Simulate click on the first copy button
            }
        }
    });

    // Function to handle text explanation
    async function explainText() {
        const text = inputText.value.trim();

        if (!text) {
            explanationArea.innerHTML = `<p style="color: red;">${ERROR_MESSAGES.INVALID_INPUT}</p>`;
            explanationArea.style.display = 'block';
            return;
        }

        explanationArea.innerHTML = '';
        explanationArea.style.display = 'block';
        resultsArea.innerHTML = ''; // Clear enhancement results
        translationArea.style.display = 'none'; // Hide translation when explaining
        loadingSpinner.style.display = 'block';
        explainButton.disabled = true;
        enhanceButton.disabled = true;
        translateButton.disabled = true;

        try {
            // Send message to background script for API call with explanation request
            const response = await chrome.runtime.sendMessage({
                action: 'explainText',
                data: text
            });

            if (response.success && response.explanation) {
                // Format the explanation for better readability
                const formattedExplanation = formatExplanationText(response.explanation);
                explanationArea.innerHTML = `
                    <h3>📝 Simple Explanation</h3>
                    <div class="explanation-content">${formattedExplanation}</div>
                `;
                displayStatusMessage('Text explained successfully!', 'success');
            } else {
                const errorMessage = response.error || ERROR_MESSAGES.API_ERROR;
                explanationArea.innerHTML = `<p style="color: red;">${errorMessage}</p>`;
            }
        } catch (error) {
            console.error('Text explanation failed:', error);
            explanationArea.innerHTML = `<p style="color: red;">${ERROR_MESSAGES.NETWORK_ERROR}</p>`;
        } finally {
            loadingSpinner.style.display = 'none';
            explainButton.disabled = false;
            enhanceButton.disabled = false;
            translateButton.disabled = false;
        }
    }

    /**
     * Formats explanation text for better readability
     * @param {string} text - The explanation text to format
     * @returns {string} Formatted HTML string
     */
    function formatExplanationText(text) {
        // Split by double line breaks first (paragraphs)
        let paragraphs = text.split(/\n\s*\n/);
        
        // If no double line breaks, split by single line breaks
        if (paragraphs.length === 1) {
            paragraphs = text.split(/\n/);
        }
        
        // If still no breaks, split by sentences for very long text
        if (paragraphs.length === 1 && text.length > 200) {
            paragraphs = text.split(/\.\s+/).map(sentence => 
                sentence.trim() + (sentence.trim().endsWith('.') ? '' : '.')
            ).filter(Boolean);
        }
        
        // Clean up and format each paragraph
        const formattedParagraphs = paragraphs
            .map(p => p.trim())
            .filter(p => p.length > 0)
            .map(p => {
                // Handle bullet points and numbered lists
                if (p.match(/^[\*\-\•]\s/) || p.match(/^\d+\.\s/)) {
                    return `<li>${p.replace(/^[\*\-\•]\s/, '').replace(/^\d+\.\s/, '')}</li>`;
                }
                // Handle questions (make them stand out)
                if (p.includes('?')) {
                    return `<p class="explanation-question">${p}</p>`;
                }
                // Regular paragraphs
                return `<p>${p}</p>`;
            });
        
        // Check if we have list items and wrap them
        const hasListItems = formattedParagraphs.some(p => p.startsWith('<li>'));
        if (hasListItems) {
            let result = '';
            let inList = false;
            
            formattedParagraphs.forEach(p => {
                if (p.startsWith('<li>')) {
                    if (!inList) {
                        result += '<ul>';
                        inList = true;
                    }
                    result += p;
                } else {
                    if (inList) {
                        result += '</ul>';
                        inList = false;
                    }
                    result += p;
                }
            });
            
            if (inList) {
                result += '</ul>';
            }
            
            return result;
        }
        
        return formattedParagraphs.join('');
    }

    // Function to handle text enhancement
    async function enhanceText() {
        const text = inputText.value.trim();
        const style = styleSelect.value;

        if (!text) {
            resultsArea.innerHTML = `<p style="color: red;">${ERROR_MESSAGES.INVALID_INPUT}</p>`;
            return;
        }

        // Save last selected style
        await setStoredData({ [STORAGE_KEYS.LAST_SELECTED_STYLE]: style });

        resultsArea.innerHTML = '';
        explanationArea.style.display = 'none'; // Hide explanation when enhancing
        translationArea.style.display = 'none'; // Hide translation when enhancing
        loadingSpinner.style.display = 'block';
        enhanceButton.disabled = true;
        explainButton.disabled = true;
        translateButton.disabled = true;

        try {
            // Send message to background script for API call
            const response = await chrome.runtime.sendMessage({
                action: 'enhanceText',
                data: text,
                style: style
            });

            if (response.success && response.variations && response.variations.length > 0) {
                response.variations.forEach((variation, index) => {
                    const variationDiv = document.createElement('div');
                    variationDiv.classList.add('variation');
                    const truncatedVariation = truncateText(variation, TEXT_TRUNCATION_LIMIT);
                    variationDiv.innerHTML = `
                        <p class="variation-text">${truncatedVariation}</p>
                        <button class="copy-button" data-text="${variation}">Copy</button>
                    `;
                    resultsArea.appendChild(variationDiv);
                });

                // Display success message
                displayStatusMessage('Text enhanced successfully!', 'success');

                // Add event listeners for copy buttons
                document.querySelectorAll('.copy-button').forEach(button => {
                    button.addEventListener('click', (e) => {
                        const textToCopy = e.target.dataset.text;
                        navigator.clipboard.writeText(textToCopy).then(() => {
                            // Optional: provide visual feedback
                            e.target.textContent = 'Copied!';
                            setTimeout(() => e.target.textContent = 'Copy', 1500);
                        }).catch(err => {
                            console.error('Failed to copy text: ', err);
                        });
                    });
                });
            } else {
                // Display the specific error message received from the background script
                const errorMessage = response.error || ERROR_MESSAGES.API_ERROR;
                resultsArea.innerHTML = `<p style="color: red;">${errorMessage}</p>`;
            }
        } catch (error) {
            console.error('Text enhancement failed:', error);
            resultsArea.innerHTML = `<p style="color: red;">${ERROR_MESSAGES.NETWORK_ERROR}</p>`;
        } finally {
            loadingSpinner.style.display = 'none';
            enhanceButton.disabled = false;
            explainButton.disabled = false;
            translateButton.disabled = false;
        }
    }

    /**
     * Displays a status message in the results area.
     * @param {string} message - The message to display.
     * @param {string} type - The type of message ('success' or 'error').
     */
    function displayStatusMessage(message, type) {
        statusMessageArea.innerHTML = `<p class="status-message ${type}">${message}</p>`;
        setTimeout(() => {
            statusMessageArea.innerHTML = ''; // Clear after a few seconds
        }, 3000);
    }

    // Function to handle text translation
    async function translateText() {
        const text = inputText.value.trim();
        const targetLanguage = languageSelect.value;

        if (!text) {
            translationArea.innerHTML = `<p style="color: red;">${ERROR_MESSAGES.INVALID_INPUT}</p>`;
            translationArea.style.display = 'block';
            return;
        }

        // Save last selected language
        await setStoredData({ [STORAGE_KEYS.LAST_SELECTED_LANGUAGE]: targetLanguage });

        translationArea.innerHTML = '';
        translationArea.style.display = 'block';
        resultsArea.innerHTML = ''; // Clear enhancement results
        explanationArea.style.display = 'none'; // Hide explanation
        loadingSpinner.style.display = 'block';
        translateButton.disabled = true;
        enhanceButton.disabled = true;
        explainButton.disabled = true;

        try {
            // Send message to background script for API call with translation request
            const response = await chrome.runtime.sendMessage({
                action: 'translateText',
                data: text,
                targetLanguage: targetLanguage
            });

            if (response.success && response.translation) {
                const languageDisplayName = getLanguageDisplayName(targetLanguage);
                translationArea.innerHTML = `
                    <h3>🌐 Translation</h3>
                    <div class="translation-language">${languageDisplayName}</div>
                    <div class="translation-content">
                        <p>${response.translation}</p>
                    </div>
                `;
                displayStatusMessage('Text translated successfully!', 'success');
            } else {
                const errorMessage = response.error || ERROR_MESSAGES.API_ERROR;
                translationArea.innerHTML = `<p style="color: red;">${errorMessage}</p>`;
            }
        } catch (error) {
            console.error('Text translation failed:', error);
            translationArea.innerHTML = `<p style="color: red;">${ERROR_MESSAGES.NETWORK_ERROR}</p>`;
        } finally {
            loadingSpinner.style.display = 'none';
            translateButton.disabled = false;
            enhanceButton.disabled = false;
            explainButton.disabled = false;
        }
    }

    /**
     * Gets the display name for a language code
     * @param {string} languageCode - The language code
     * @returns {string} The display name
     */
    function getLanguageDisplayName(languageCode) {
        const languageMap = {
            'spanish': 'Spanish (Español)',
            'french': 'French (Français)',
            'german': 'German (Deutsch)',
            'italian': 'Italian (Italiano)',
            'portuguese': 'Portuguese (Português)',
            'chinese': 'Chinese Simplified (中文)',
            'japanese': 'Japanese (日本語)',
            'korean': 'Korean (한국어)',
            'arabic': 'Arabic (العربية)',
            'russian': 'Russian (Русский)',
            'dutch': 'Dutch (Nederlands)',
            'swedish': 'Swedish (Svenska)',
            'norwegian': 'Norwegian (Norsk)',
            'danish': 'Danish (Dansk)',
            'finnish': 'Finnish (Suomi)',
            'polish': 'Polish (Polski)',
            'czech': 'Czech (Čeština)',
            'hungarian': 'Hungarian (Magyar)',
            'romanian': 'Romanian (Română)',
            'greek': 'Greek (Ελληνικά)',
            'turkish': 'Turkish (Türkçe)',
            'hindi': 'Hindi (हिन्दी)',
            'bengali': 'Bengali (বাংলা)',
            'urdu': 'Urdu (اردو)',
            'tamil': 'Tamil (தமிழ்)',
            'telugu': 'Telugu (తెలుగు)',
            'marathi': 'Marathi (मराठी)',
            'gujarati': 'Gujarati (ગુજરાતી)',
            'kannada': 'Kannada (ಕನ್ನಡ)',
            'malayalam': 'Malayalam (മലയാളം)',
            'thai': 'Thai (ไทย)',
            'vietnamese': 'Vietnamese (Tiếng Việt)',
            'indonesian': 'Indonesian (Bahasa Indonesia)',
            'malay': 'Malay (Bahasa Melayu)',
            'hebrew': 'Hebrew (עברית)',
            'swahili': 'Swahili (Kiswahili)',
            'hausa': 'Hausa (Harshen Hausa)',
            'yoruba': 'Yoruba (Èdè Yorùbá)',
            'amharic': 'Amharic (አማርኛ)'
        };
        
        return languageMap[languageCode] || languageCode.charAt(0).toUpperCase() + languageCode.slice(1);
    }
}); 