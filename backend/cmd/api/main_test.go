package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestReadyHandler(t *testing.T) {
	for _, tt := range []struct {
		name string
		err  error
		want int
	}{
		{"database chạy", nil, http.StatusOK},
		{"database lỗi", errors.New("connection refused"), http.StatusServiceUnavailable},
	} {
		t.Run(tt.name, func(t *testing.T) {
			ping := func(ctx context.Context) error {
				if _, ok := ctx.Deadline(); !ok {
					t.Error("ping không có thời hạn")
				}
				return tt.err
			}
			rec := httptest.NewRecorder()
			readyHandler(ping, slog.New(slog.DiscardHandler))(rec, httptest.NewRequest(http.MethodGet, "/health/ready", nil))
			if rec.Code != tt.want {
				t.Errorf("status = %d, want %d", rec.Code, tt.want)
			}
		})
	}
}
