document.addEventListener('DOMContentLoaded', () => {
    const promptInput = document.getElementById('promptInput');
    const generateBtn = document.getElementById('generateBtn');
    const clearBtn = document.getElementById('clearBtn');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const outputDiv = document.getElementById('output');
    const styleSelect = document.getElementById('styleSelect');
    const lengthSelect = document.getElementById('lengthSelect');
    const toneSelect = document.getElementById('toneSelect');
    const historyList = document.getElementById('historyList');


    const generateCitationBtn = document.getElementById('generateCitation');
    const checkGrammarBtn = document.getElementById('checkGrammar');
    const enhanceVocabularyBtn = document.getElementById('enhanceVocabulary');
    const generateAbstractBtn = document.getElementById('generateAbstract');
    const generateThesisBtn = document.getElementById('generateThesis');
    const checkPlagiarismBtn = document.getElementById('checkPlagiarism');
    const suggestReferencesBtn = document.getElementById('suggestReferences');
    const citationStyle = document.getElementById('citationStyle');

    
    const templateCards = document.querySelectorAll('.template-card');

    
    let history = JSON.parse(localStorage.getItem('writingHistory') || '[]');
    updateHistoryList();

    const stopBtn = document.getElementById('stopBtn');
    let abortController = null;

    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    if (clearHistoryBtn) {
        console.log("Clear History button found and listener being attached.");
        clearHistoryBtn.addEventListener('click', () => {
            console.log("Clear History button clicked!");

            if (confirm('Are you sure you want to clear your history?')) {
                console.log("User confirmed clearing history.");
                history = [];
                localStorage.removeItem('writingHistory');
                updateHistoryList();
                console.log("History clear logic executed.");
            } else {
                console.log("User cancelled clearing history.");
            }
        });
    } else {
        console.log("Clear History button NOT found in DOM at load time.");
    }

    function createPrompt(basePrompt, style, length, tone) {
        const stylePrompts = {
            creative: "Write in a creative and engaging style",
            academic: "Write in a formal academic style",
            business: "Write in a professional business style",
            casual: "Write in a casual, conversational style",
            technical: "Write in a technical, detailed style",
            storytelling: "Write in a narrative, storytelling style"
        };

        const lengthPrompts = {
            short: "Keep it concise (2-3 paragraphs)",
            medium: "Write a moderate length piece (4-6 paragraphs)",
            long: "Write a detailed piece (7+ paragraphs)"
        };

        const tonePrompts = {
            neutral: "Use a neutral tone",
            formal: "Use a formal tone",
            friendly: "Use a friendly, approachable tone",
            professional: "Use a professional tone",
            enthusiastic: "Use an enthusiastic, energetic tone"
        };

        return `${stylePrompts[style]}. ${lengthPrompts[length]}. ${tonePrompts[tone]}. ${basePrompt}`;
    }

    async function generateText(prompt, signal) {
        try {
            const response = await fetch('http://localhost:11434/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    model: 'llama3:latest',
                    prompt: prompt,
                    stream: true,
                    options: {
                        temperature: 0.7,
                        top_p: 0.9,
                        max_tokens: 500
                    }
                }),
                signal
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Server error: ${response.status} - ${errorText}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullResponse = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n').filter(line => line.trim());

                for (const line of lines) {
                    try {
                        const data = JSON.parse(line);
                        if (data.response) {
                            fullResponse += data.response;
                            outputDiv.textContent = fullResponse;
                        }
                    } catch (e) {
                        console.error('Error parsing chunk:', e);
                    }
                }
            }

            return fullResponse;
        } catch (error) {
            if (error.name === 'AbortError') {
                // If it's an abort error, re-throw it so the calling function can catch it
                throw error;
            } else {
                console.error('Error details:', error);
                throw new Error(`Failed to generate text: ${error.message}`);
            }
        }
    }

    // Generate button click handler
    generateBtn.addEventListener('click', async () => {
        const basePrompt = promptInput.value.trim();
        if (!basePrompt) {
            outputDiv.textContent = "Please enter a prompt first.";
            return;
        }

        setLoading(true);
        if (!outputDiv.textContent.trim()) {
            outputDiv.textContent = "Generating...";
        }

        abortController = new AbortController();
        stopBtn.disabled = false;

        try {
            const style = styleSelect.value;
            const length = lengthSelect.value;
            const tone = toneSelect.value;
            const fullPrompt = createPrompt(basePrompt, style, length, tone);

            console.log('Sending prompt:', fullPrompt);
            const generatedText = await generateText(fullPrompt, abortController.signal);
            console.log('Received response:', generatedText);

            // Only update if not aborted
            if (generatedText !== undefined) {
                outputDiv.textContent = generatedText;

                // --- NEW CODE FOR AUTOMATIC SAVE ---
                const prompt = basePrompt;
                const output = generatedText;

                const historyItem = {
                    id: Date.now(),
                    prompt,
                    output,
                    style,
                    length,
                    tone,
                    timestamp: new Date().toISOString()
                };

                history.unshift(historyItem);
                if (history.length > 10) history.pop();
                
                localStorage.setItem('writingHistory', JSON.stringify(history));
                updateHistoryList();
                // --- END NEW CODE ---
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                console.log("Generation was aborted by user. Content not saved automatically.");
                // The outputDiv already has the partial content from streaming, so no need to clear/reset it here.
            } else {
                console.error('Generation error:', error);
                outputDiv.textContent = `Error: ${error.message}`;
            }
        } finally {
            setLoading(false);
            stopBtn.disabled = true;
            abortController = null;
        }
    });

    // Clear button click handler
    clearBtn.addEventListener('click', () => {
        promptInput.value = '';
        outputDiv.textContent = '';
        stopBtn.disabled = true;
    });

    // Copy button click handler
    copyBtn.addEventListener('click', () => {
        const text = outputDiv.textContent;
        if (!text) return;

        navigator.clipboard.writeText(text).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<span>✓</span>';
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
            }, 2000);
        });
    });

    // Download button click handler
    downloadBtn.addEventListener('click', () => {
        const text = outputDiv.textContent;
        if (!text) return;

        const blob = new Blob([text], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-writing-${new Date().toISOString()}.txt`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    });

    // Update history list
    function updateHistoryList() {
        if (!historyList) return;
        if (!history || history.length === 0) {
            historyList.innerHTML = '<div style="color:#888;">No history yet.</div>';
            return;
        }
        historyList.innerHTML = history.map(item => `
            <div class="history-item" data-id="${item.id}">
                <div class="prompt">${item.prompt}</div>
                <div class="preview">${item.output.substring(0, 100)}...</div>
            </div>
        `).join('');

        // Add click handlers to history items
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', () => {
                const historyItem = history.find(h => h.id === parseInt(item.dataset.id));
                if (historyItem) {
                    promptInput.value = historyItem.prompt;
                    outputDiv.textContent = historyItem.output;
                    styleSelect.value = historyItem.style;
                    lengthSelect.value = historyItem.length;
                    toneSelect.value = historyItem.tone;
                }
            });
        });
    }

    // Loading state handler
    function setLoading(isLoading) {
        generateBtn.disabled = isLoading;
        generateBtn.textContent = isLoading ? 'Generating...' : 'Generate';
    }

    // Citation Generation
    generateCitationBtn.addEventListener('click', async () => {
        const text = promptInput.value.trim();
        if (!text) {
            alert('Please enter text to generate citation');
            return;
        }

        const style = citationStyle.value;
        const prompt = `Generate a ${style} citation for the following text: ${text}`;
        
        try {
            const citation = await generateText(prompt, abortController.signal);
            outputDiv.textContent = citation;
        } catch (error) {
            outputDiv.textContent = `Error generating citation: ${error.message}`;
        }
    });

    // Grammar Check
    checkGrammarBtn.addEventListener('click', async () => {
        const text = promptInput.value.trim();
        if (!text) {
            alert('Please enter text to check grammar');
            return;
        }

        const prompt = `Check and correct the grammar in the following text. Provide the corrected version and explain the changes: ${text}`;
        
        try {
            const correctedText = await generateText(prompt, abortController.signal);
            outputDiv.textContent = correctedText;
        } catch (error) {
            outputDiv.textContent = `Error checking grammar: ${error.message}`;
        }
    });

    // Vocabulary Enhancement
    enhanceVocabularyBtn.addEventListener('click', async () => {
        const text = promptInput.value.trim();
        if (!text) {
            alert('Please enter text to enhance vocabulary');
            return;
        }

        const prompt = `Enhance the vocabulary in the following text to make it more academic and sophisticated. Provide the enhanced version and explain the changes: ${text}`;
        
        try {
            const enhancedText = await generateText(prompt, abortController.signal);
            outputDiv.textContent = enhancedText;
        } catch (error) {
            outputDiv.textContent = `Error enhancing vocabulary: ${error.message}`;
        }
    });

    // Abstract Generation
    generateAbstractBtn.addEventListener('click', async () => {
        const text = promptInput.value.trim();
        if (!text) {
            alert('Please enter the main text to generate an abstract');
            return;
        }

        const prompt = `Generate an academic abstract for the following text: ${text}`;
        
        try {
            const abstract = await generateText(prompt, abortController.signal);
            outputDiv.textContent = abstract;
        } catch (error) {
            outputDiv.textContent = `Error generating abstract: ${error.message}`;
        }
    });

    // Thesis Statement Generation
    generateThesisBtn.addEventListener('click', async () => {
        const text = promptInput.value.trim();
        if (!text) {
            alert('Please enter your research topic or main idea');
            return;
        }

        const prompt = `Generate a strong thesis statement for the following topic: ${text}`;
        
        try {
            const thesis = await generateText(prompt, abortController.signal);
            outputDiv.textContent = thesis;
        } catch (error) {
            outputDiv.textContent = `Error generating thesis statement: ${error.message}`;
        }
    });

    // Plagiarism Check
    checkPlagiarismBtn.addEventListener('click', async () => {
        const text = promptInput.value.trim();
        if (!text) {
            alert('Please enter text to check for plagiarism');
            return;
        }

        const prompt = `Analyze the following text for potential plagiarism issues and suggest improvements: ${text}`;
        
        try {
            const analysis = await generateText(prompt, abortController.signal);
            outputDiv.textContent = analysis;
        } catch (error) {
            outputDiv.textContent = `Error checking plagiarism: ${error.message}`;
        }
    });

    // Reference Suggestions
    suggestReferencesBtn.addEventListener('click', async () => {
        const text = promptInput.value.trim();
        if (!text) {
            alert('Please enter your topic or research area');
            return;
        }

        const prompt = `Suggest relevant academic references and sources for the following topic: ${text}`;
        
        try {
            const references = await generateText(prompt, abortController.signal);
            outputDiv.textContent = references;
        } catch (error) {
            outputDiv.textContent = `Error suggesting references: ${error.message}`;
        }
    });

    // Template Selection
    templateCards.forEach(card => {
        card.addEventListener('click', () => {
            const template = card.dataset.template;
            let templatePrompt = '';

            switch (template) {
                case 'research-paper':
                    templatePrompt = 'Generate a research paper structure with the following sections:\n\n1. Abstract\n2. Introduction\n3. Literature Review\n4. Methodology\n5. Results\n6. Discussion\n7. Conclusion\n8. References\n\nPlease provide a brief description of what should be included in each section.';
                    break;
                case 'literature-review':
                    templatePrompt = 'Generate a literature review structure with the following sections:\n\n1. Introduction\n2. Theoretical Framework\n3. Methodology\n4. Critical Analysis\n5. Synthesis\n6. Conclusion\n7. References\n\nPlease provide a brief description of what should be included in each section.';
                    break;
                case 'case-study':
                    templatePrompt = 'Generate a case study structure with the following sections:\n\n1. Executive Summary\n2. Background\n3. Problem Statement\n4. Analysis\n5. Solutions\n6. Recommendations\n7. References\n\nPlease provide a brief description of what should be included in each section.';
                    break;
                case 'thesis':
                    templatePrompt = 'Generate a thesis/dissertation structure with the following sections:\n\n1. Title Page\n2. Abstract\n3. Acknowledgments\n4. Table of Contents\n5. List of Figures/Tables\n6. Introduction\n7. Literature Review\n8. Methodology\n9. Results\n10. Discussion\n11. Conclusion\n12. References\n13. Appendices\n\nPlease provide a brief description of what should be included in each section.';
                    break;
            }

            promptInput.value = templatePrompt;
        });
    });

    stopBtn.addEventListener('click', () => {
        if (abortController) {
            abortController.abort();
            stopBtn.disabled = true;
        }
    });
});