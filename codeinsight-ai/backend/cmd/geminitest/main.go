package main

import (
	"context"
	"fmt"
	"os"

	"github.com/google/generative-ai-go/genai"
	"github.com/joho/godotenv"
	"google.golang.org/api/option"
)

func main() {
	_ = godotenv.Load() // loads backend/.env

	apiKey := os.Getenv("GEMINI_API_KEY")
	if apiKey == "" {
		fmt.Println("GEMINI_API_KEY is missing")
		return
	}

	ctx := context.Background()
	client, err := genai.NewClient(ctx, option.WithAPIKey(apiKey))
	if err != nil {
		fmt.Println("Create client error:", err)
		return
	}
	defer client.Close()

	model := client.GenerativeModel("gemini-flash-latest")
	resp, err := model.GenerateContent(ctx, genai.Text("Say: Gemini key works"))
	if err != nil {
		fmt.Println("Generate error:", err)
		return
	}

	fmt.Println("OK:", resp.Candidates[0].Content.Parts[0])
}