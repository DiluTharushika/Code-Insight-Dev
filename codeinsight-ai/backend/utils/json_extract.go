package utils

import (
	"regexp"
	"strings"
)

var codeFenceJSON = regexp.MustCompile("(?s)```json\\s*(\\{.*?\\})\\s*```|```\\s*(\\{.*?\\})\\s*```")

func ExtractJSON(s string) string {
	s = strings.TrimSpace(s)

	// If it's already pure JSON
	if strings.HasPrefix(s, "{") && strings.HasSuffix(s, "}") {
		return s
	}

	m := codeFenceJSON.FindStringSubmatch(s)
	if len(m) >= 3 {
		if strings.TrimSpace(m[1]) != "" {
			return strings.TrimSpace(m[1])
		}
		if strings.TrimSpace(m[2]) != "" {
			return strings.TrimSpace(m[2])
		}
	}

	return s
}