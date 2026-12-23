install:
	npm ci

lint:
	npx oxlint && npx oxfmt --check

lint-fix:
	npx oxfmt && npx oxlint --fix

test:
	npm test

test-coverage:
	npm test -- --coverage