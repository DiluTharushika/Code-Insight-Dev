package services

import (
	"context"
	"fmt"
	"os"
	"regexp"
	"strconv"

	"github.com/google/go-github/v58/github"
	"golang.org/x/oauth2"
)

type GitHubService struct {
	client *github.Client
}

func NewGitHubService() *GitHubService {
	ctx := context.Background()
	token := os.Getenv("GITHUB_TOKEN")

	ts := oauth2.StaticTokenSource(&oauth2.Token{AccessToken: token})
	tc := oauth2.NewClient(ctx, ts)

	return &GitHubService{client: github.NewClient(tc)}
}

func (s *GitHubService) ParsePRURL(prURL string) (owner, repo string, prNumber int, err error) {
	re := regexp.MustCompile(`github\.com/([^/]+)/([^/]+)/pull/(\d+)`)
	matches := re.FindStringSubmatch(prURL)
	if len(matches) != 4 {
		return "", "", 0, fmt.Errorf("invalid GitHub PR URL")
	}

	owner = matches[1]
	repo = matches[2]
	prNumber, err = strconv.Atoi(matches[3])
	if err != nil {
		return "", "", 0, fmt.Errorf("invalid PR number")
	}
	return owner, repo, prNumber, nil
}

func (s *GitHubService) FetchPR(owner, repo string, prNumber int) (*github.PullRequest, error) {
	ctx := context.Background()
	pr, _, err := s.client.PullRequests.Get(ctx, owner, repo, prNumber)
	if err != nil {
		return nil, err
	}
	return pr, nil
}

func (s *GitHubService) FetchPRFiles(owner, repo string, prNumber int) ([]*github.CommitFile, error) {
	ctx := context.Background()
	files, _, err := s.client.PullRequests.ListFiles(ctx, owner, repo, prNumber, nil)
	if err != nil {
		return nil, err
	}
	return files, nil
}