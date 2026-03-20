# Procedural City Generator - Makefile
# Graphics Design Exam Project

.PHONY: all compile clean run test validate

# Default target: compile and validate
all: compile

# Compile: validate JavaScript source files
compile: validate
	@echo "Compilation complete. All source files validated."

# Validate source files exist and run unit tests
validate:
	@echo "Validating source files..."
	@test -f index.html || (echo "ERROR: index.html missing"; exit 1)
	@test -f js/main.js || (echo "ERROR: js/main.js missing"; exit 1)
	@test -f js/l-system.js || (echo "ERROR: js/l-system.js missing"; exit 1)
	@test -f js/noise.js || (echo "ERROR: js/noise.js missing"; exit 1)
	@test -f js/city-generator.js || (echo "ERROR: js/city-generator.js missing"; exit 1)
	@echo "All required files present."
	@echo "Running module tests..."
	@node tests/validate.js

# Clean: remove core files, object files, and other build artifacts
clean:
	@echo "Cleaning build artifacts..."
	@rm -f core core.* 2>/dev/null || true
	@rm -f *.o *.obj *.exe 2>/dev/null || true
	@rm -f js/*.o js/*.obj 2>/dev/null || true
	@rm -rf dist build .cache 2>/dev/null || true
	@rm -f .DS_Store Thumbs.db 2>/dev/null || true
	@echo "Clean complete."

# Run: start local server for testing
run:
	@echo "Starting server at http://localhost:3000"
	@npx serve . -p 3000

# Test: alias for run
test: run
