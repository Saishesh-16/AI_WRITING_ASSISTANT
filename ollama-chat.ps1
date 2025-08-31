Write-Host "Ollama Chat Interface" -ForegroundColor Green
Write-Host "Type 'exit' to quit" -ForegroundColor Yellow
Write-Host "----------------------------------------"

# First, test if Ollama is running
try {
    $testResponse = Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get
    Write-Host "Connected to Ollama successfully!" -ForegroundColor Green
    Write-Host "Available models:" -ForegroundColor Cyan
    $testResponse.models | ForEach-Object { Write-Host "- $($_.name)" }
} catch {
    Write-Host "Error: Could not connect to Ollama. Make sure Ollama is running (ollama serve)" -ForegroundColor Red
    exit
}

Write-Host "`nStarting chat..." -ForegroundColor Green
Write-Host "----------------------------------------"

while ($true) {
    $prompt = Read-Host "`nEnter your prompt"
    
    if ($prompt -eq "exit") {
        break
    }
    
    Write-Host "`nGenerating response..." -ForegroundColor Cyan
    
    try {
        $body = @{
            model = "llama3:latest"
            prompt = $prompt
            stream = $false
        } | ConvertTo-Json
        
        Write-Host "Sending request to Ollama..." -ForegroundColor Yellow
        $response = Invoke-RestMethod -Uri "http://localhost:11434/api/generate" -Method Post -Body $body -ContentType "application/json"
        
        if ($response.response) {
            Write-Host "`nResponse:" -ForegroundColor Green
            Write-Host "----------------------------------------"
            Write-Host $response.response
            Write-Host "----------------------------------------"
        } else {
            Write-Host "No response received from Ollama" -ForegroundColor Red
            Write-Host "Raw response:" -ForegroundColor Yellow
            Write-Host ($response | ConvertTo-Json)
        }
    }
    catch {
        Write-Host "Error details:" -ForegroundColor Red
        Write-Host "Message: $($_.Exception.Message)" -ForegroundColor Red
        if ($_.Exception.Response) {
            Write-Host "Status code: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
            Write-Host "Status description: $($_.Exception.Response.StatusDescription)" -ForegroundColor Red
        }
    }
} 