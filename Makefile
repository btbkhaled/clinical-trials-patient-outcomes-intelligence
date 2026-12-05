.PHONY: install data pipeline dashboard build test lint typecheck docker docker-smoke clean

install:
	uv sync --python 3.12 --extra dev --extra api
	cd dashboard && pnpm install

data:
	uv run python scripts/prepare_data.py --snapshot 2026-12-05
	uv run python scripts/normalize_data.py --snapshot 2026-12-05

pipeline:
	uv run python -m clinical_intel.pipeline

dashboard:
	cd dashboard && pnpm dev

build:
	cd dashboard && pnpm build

test:
	uv run pytest
	cd dashboard && pnpm typecheck

lint:
	uv run ruff check .
	cd dashboard && pnpm lint

typecheck:
	uv run mypy src
	cd dashboard && pnpm typecheck

docker:
	docker build -t clinical-trials-dashboard:local .

docker-smoke:
	docker run --rm -d --name clinical-trials-smoke -p 3001:3000 clinical-trials-dashboard:local
	@for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do \
		code=$$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/ || true); \
		[ "$$code" = "200" ] && break; sleep 1; \
	done; \
	echo "home=$$code"; \
	curl -s http://localhost:3001/ | grep -q "Every trial is an argument"; \
	docker rm -f clinical-trials-smoke >/dev/null

clean:
	rm -rf .pytest_cache .ruff_cache .mypy_cache htmlcov
	cd dashboard && rm -rf .next
