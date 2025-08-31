import requests
import json

def generate_text(prompt):
    """Generate text using Ollama directly."""
    try:
        response = requests.post(
            'http://localhost:11434/api/generate',
            json={
                'model': 'llama3:latest',
                'prompt': prompt
            }
        )
        response.raise_for_status()  # Raise an exception for bad status codes
        return response.json()['response']
    except Exception as e:
        return f"Error: {str(e)}"

def main():
    print("Simple Ollama Text Generator")
    print("Type 'exit' to quit")
    print("-" * 30)
    
    while True:
        prompt = input("\nEnter your prompt: ")
        if prompt.lower() == 'exit':
            break
            
        print("\nGenerating response...")
        response = generate_text(prompt)
        print("\nResponse:")
        print("-" * 30)
        print(response)
        print("-" * 30)

if __name__ == "__main__":
    main() 