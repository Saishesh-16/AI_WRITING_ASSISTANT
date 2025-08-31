# Contents of /ai-writing-assistant/ai-writing-assistant/src/main.py

import os
from assistant import WritingAssistant
from config import load_config

def main():
    config = load_config('config/settings.json')
    assistant = WritingAssistant(config)
    
    print("AI Writing Assistant is running...")
    
    while True:
        prompt = input("Enter your prompt (or 'exit' to quit): ")
        if prompt.lower() == 'exit':
            break
        generated_text = assistant.generate_text(prompt)
        print("Generated Text:", generated_text)
        if generated_text is not None:
            print("Generated Text:", generated_text)

if __name__ == "__main__":
    main()