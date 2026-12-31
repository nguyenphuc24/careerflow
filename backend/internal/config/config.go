package config

import (
	"fmt"
	"os"
)

type Config struct {
	HTTPAddr string
	// Add other configuration fields as needed
}

func Load() (Config, error) {
	httpAddr := os.Getenv("HTTP_ADDR")
	if httpAddr == "" {
		return Config{}, fmt.Errorf("HTTP_ADDR environment variable is not set")
	}
	return Config{
		HTTPAddr: httpAddr,
	}, nil

}
