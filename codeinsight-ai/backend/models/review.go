package models


// Request from frontend
type ReviewRequest struct {
	PRURL string `json:"pr_url" binding:"required"`
}

// Response to frontend
type ReviewResponse struct {
	Summary         string     `json:"summary"`
	RiskScores      RiskScores `json:"risk_scores"`
	Issues          []Issue    `json:"issues"`
	TestSuggestions []string   `json:"test_suggestions"`
}

// Risk scores
type RiskScores struct {
	Overall         int    `json:"overall"`
	BugRisk         string `json:"bug_risk"`
	SecurityRisk    string `json:"security_risk"`
	Performance     string `json:"performance"`
	Maintainability string `json:"maintainability"`
	Readability     string `json:"readability"`
}

// Individual issue found
type Issue struct {
	File       string `json:"file"`
	Line       int    `json:"line"`
	Severity   string `json:"severity"`
	Message    string `json:"message"`
	Suggestion string `json:"suggestion"`
}