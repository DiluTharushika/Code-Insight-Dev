package handlers

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"sync"
	"time"

	"codeinsight-ai/backend/models"
	"codeinsight-ai/backend/services"
	"codeinsight-ai/backend/utils"

	"github.com/gin-gonic/gin"
)

type ReviewHandler struct {
	gh  *services.GitHubService
	ai  *services.GeminiService
}

func NewReviewHandler(gh *services.GitHubService, ai *services.GeminiService) *ReviewHandler {
	return &ReviewHandler{gh: gh, ai: ai}
}

func (h *ReviewHandler) ReviewPR(c *gin.Context) {
	var req models.ReviewRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body. expected {\"pr_url\": \"...\"}"})
		return
	}

	owner, repo, prNumber, err := h.gh.ParsePRURL(strings.TrimSpace(req.PRURL))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	pr, err := h.gh.FetchPR(owner, repo, prNumber)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	files, err := h.gh.FetchPRFiles(owner, repo, prNumber)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Format file patches concurrently (goroutines)
	type fileChunk struct {
		Name  string
		Patch string
	}
	ch := make(chan fileChunk, len(files))

	var wg sync.WaitGroup
	for _, f := range files {
		f := f
		wg.Add(1)
		go func() {
			defer wg.Done()
			patch := f.GetPatch()
			if strings.TrimSpace(patch) == "" {
				return
			}
			ch <- fileChunk{
				Name:  f.GetFilename(),
				Patch: patch,
			}
		}()
	}

	wg.Wait()
	close(ch)

	// Collect up to N files to keep prompt small (MVP)
	const maxFiles = 10
	var chunks []fileChunk
	for x := range ch {
		chunks = append(chunks, x)
		if len(chunks) >= maxFiles {
			break
		}
	}

	var sb strings.Builder
	sb.WriteString("You are a senior software engineer reviewing a GitHub Pull Request.\n")
	sb.WriteString("Return ONLY valid JSON (no markdown, no backticks).\n")
	sb.WriteString("JSON schema:\n")
	sb.WriteString(`{
  "summary": "string",
  "risk_scores": {
    "overall": 0,
    "bug_risk": "low|medium|high",
    "security_risk": "low|medium|high",
    "performance": "poor|ok|good|excellent",
    "maintainability": "low|medium|high",
    "readability": "low|medium|high|excellent"
  },
  "issues": [
    {"file":"string","line":0,"severity":"low|medium|high","message":"string","suggestion":"string"}
  ],
  "test_suggestions": ["string"]
}` + "\n\n")

	sb.WriteString("PR context:\n")
	sb.WriteString(fmt.Sprintf("Repo: %s/%s\n", owner, repo))
	sb.WriteString(fmt.Sprintf("PR: #%d\n", prNumber))
	if pr.Title != nil {
		sb.WriteString(fmt.Sprintf("Title: %s\n", pr.GetTitle()))
	}
	if pr.Body != nil {
		sb.WriteString(fmt.Sprintf("Description: %s\n", pr.GetBody()))
	}
	sb.WriteString("\nChanged file patches:\n")

	for _, fc := range chunks {
		sb.WriteString("\n--- FILE: " + fc.Name + " ---\n")
		sb.WriteString(fc.Patch + "\n")
	}

	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()

	raw, err := h.ai.Generate(ctx, sb.String())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	onlyJSON := utils.ExtractJSON(raw)

	var out models.ReviewResponse
	if err := json.Unmarshal([]byte(onlyJSON), &out); err != nil {
		// Fallback: return raw text so you can debug the prompt
		c.JSON(http.StatusOK, gin.H{
			"warning":   "AI response was not valid JSON yet (MVP). Returning raw response.",
			"ai_output": raw,
		})
		return
	}

	c.JSON(http.StatusOK, out)
}