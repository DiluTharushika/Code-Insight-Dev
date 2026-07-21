package main

import (
	"context"
	"fmt"
	"os"
	"strings"

	"github.com/google/generative-ai-go/genai"
	"github.com/joho/godotenv"
	"google.golang.org/api/iterator"
	"google.golang.org/api/option"
)

func main() {
	_ = godotenv.Load()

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

	it := client.ListModels(ctx)
	for {
		m, err := it.Next()
		if err == iterator.Done {
			break
		}
		if err != nil {
			fmt.Println("ListModels error:", err)
			return
		}

		// Print only models that support generateContent
		methods := strings.Join(m.SupportedGenerationMethods, ",")
		if strings.Contains(methods, "generateContent") {
			fmt.Printf("%s  | methods: %s\n", m.Name, methods)
		}
	}
}