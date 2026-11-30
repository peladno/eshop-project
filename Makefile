.PHONY: help install dev prod dev-client dev-server prod-client prod-server seed test test-unit test-e2e typecheck build firebase-login deploy clean

help: ## Show available Make commands
	@echo "KOVA E-Commerce — Available commands:"
	@echo ""
	@grep -E '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies for both client and server
	npm --prefix server install
	npm --prefix client install

dev: ## Start full stack in DEVELOPMENT mode (local URLs: server :8080 + client :5173)
	@trap 'kill 0' INT TERM; \
	npm --prefix server run dev & \
	npm --prefix client run dev & \
	wait

prod: build ## Build & start full stack in PRODUCTION mode (real production URLs)
	@trap 'kill 0' INT TERM; \
	npm --prefix server run start & \
	npm --prefix client run preview & \
	wait

dev-client: ## Start Vite frontend in development mode (targets VITE_API_URL_DEV)
	npm --prefix client run dev

dev-server: ## Start Express backend in development mode (NODE_ENV=development, WEB_DEV)
	npm --prefix server run dev

prod-client: ## Build & serve frontend in production mode (targets VITE_API_URL_PROD)
	npm --prefix client run prod

prod-server: ## Build & start Express backend in production mode (NODE_ENV=production, WEB_PROD)
	npm --prefix server run prod

seed: ## Seed sample catalog products into Supabase
	npm --prefix server run seed

test: test-unit test-e2e ## Run all unit and end-to-end tests (server + client)

test-unit: ## Run unit tests for both server and client
	npm --prefix server run test:unit
	npm --prefix client run test:unit

test-e2e: ## Run end-to-end tests for server API and Playwright Chrome browser
	npm --prefix server run test:e2e
	npm --prefix client run test:e2e

typecheck: ## Run TypeScript checks across client and server
	npm --prefix client run typecheck
	npm --prefix server run typecheck

build: ## Build production bundles for client and server
	npm --prefix client run build
	npm --prefix server run build

firebase-login: ## Refresh Google OAuth login for Firebase CLI
	./node_modules/.bin/firebase login --reauth

deploy: ## Build frontend in production mode and deploy to Firebase Hosting
	@grep -qE '^VITE_API_URL_PROD=https://' client/.env || (echo "\033[31mError: Set VITE_API_URL_PROD=https://<your-render-url> in client/.env before deploying.\033[0m" && exit 1)
	npm --prefix client run build
	./node_modules/.bin/firebase deploy --only hosting

clean: ## Remove build and test artifacts
	rm -rf client/dist server/dist client/playwright-report client/test-results
