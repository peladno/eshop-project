.PHONY: help install dev client server seed test test-unit test-e2e typecheck build clean

help: ## Show available Make commands
	@echo "KOVA E-Commerce — Available commands:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-14s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies for both client and server
	npm --prefix server install
	npm --prefix client install

dev: ## Start both backend API (:8080) and frontend (:5173) together
	@trap 'kill 0' INT TERM; \
	npm --prefix server run dev & \
	npm --prefix client run dev & \
	wait

client: ## Start only the Vite frontend (:5173)
	npm --prefix client run dev

server: ## Start only the Express backend (:8080)
	npm --prefix server run dev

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

clean: ## Remove build and test artifacts
	rm -rf client/dist server/dist client/playwright-report client/test-results
