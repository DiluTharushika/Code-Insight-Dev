package main

import (
	"log"
	"os"

	"codeinsight-ai/backend/handlers"
	"codeinsight-ai/backend/services"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	if err := godotenv.Load(); err != nil {
		log.Fatal("Error loading .env file")
	}

	router := gin.Default()
	router.SetTrustedProxies(nil)

	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000"},
		AllowMethods:     []string{"GET", "POST"},
		AllowHeaders:     []string{"Content-Type"},
		AllowCredentials: true,
	}))

	router.GET("/ping", func(c *gin.Context) {
		c.JSON(200, gin.H{"message": "pong", "status": "CodeInsight API is running!"})
	})

	gh := services.NewGitHubService()
	ai := services.NewGeminiService()
	reviewHandler := handlers.NewReviewHandler(gh, ai)

	router.POST("/api/review", reviewHandler.ReviewPR)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server starting on port %s...\n", port)
	router.Run(":" + port)
}