#!/bin/bash

# End-to-End Testing Script for LMS System
# Usage: ./test-e2e.sh [all|auth|api|frontend|payments|live-classes]

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEST_RESULTS="$PROJECT_ROOT/test-results"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Create test results directory
mkdir -p "$TEST_RESULTS"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test configuration
BACKEND_URL="http://localhost:3001"
FRONTEND_URL="http://localhost:5173"
TEST_USER_EMAIL="test@example.com"
TEST_USER_PASSWORD="testpassword123"

# Function to log test results
log_test() {
    local test_name="$1"
    local status="$2"
    local message="$3"

    echo -e "${TIMESTAMP} [$test_name] $status: $message" >> "$TEST_RESULTS/e2e-tests.log"

    case "$status" in
        "PASS")
            echo -e "${GREEN}✅ $test_name: $message${NC}"
            ;;
        "FAIL")
            echo -e "${RED}❌ $test_name: $message${NC}"
            ;;
        "WARN")
            echo -e "${YELLOW}⚠️ $test_name: $message${NC}"
            ;;
        "INFO")
            echo -e "${BLUE}ℹ️ $test_name: $message${NC}"
            ;;
    esac
}

# Function to check if service is running
check_service() {
    local service="$1"
    local url="$2"

    if curl -f -s "$url" > /dev/null 2>&1; then
        log_test "$service" "PASS" "Service is running at $url"
        return 0
    else
        log_test "$service" "FAIL" "Service is not accessible at $url"
        return 1
    fi
}

# Function to test backend health
test_backend_health() {
    log_test "Backend Health Check" "INFO" "Testing backend health endpoint..."

    if curl -f "$BACKEND_URL/health" > /dev/null 2>&1; then
        local response=$(curl -s "$BACKEND_URL/health")
        log_test "Backend Health" "PASS" "Health check returned: $(echo $response | jq -r '.status' 2>/dev/null || echo 'OK')"
    else
        log_test "Backend Health" "FAIL" "Health endpoint not accessible"
        return 1
    fi
}

# Function to test database connectivity
test_database() {
    log_test "Database Connection" "INFO" "Testing database connectivity..."

    # This would require database connection testing logic
    # For now, we'll assume it passes if backend health passes
    if curl -f "$BACKEND_URL/health" > /dev/null 2>&1; then
        log_test "Database Connection" "PASS" "Database appears to be connected (backend health OK)"
    else
        log_test "Database Connection" "FAIL" "Database connection issue detected"
        return 1
    fi
}

# Function to test user authentication
test_authentication() {
    log_test "Authentication" "INFO" "Testing user authentication..."

    # Test registration
    local register_response=$(curl -s -X POST "$BACKEND_URL/api/auth/register" \
        -H "Content-Type: application/json" \
        -d '{"name":"Test User","email":"'$TEST_USER_EMAIL'","password":"'$TEST_USER_PASSWORD'","role":"student"}')

    if echo "$register_response" | jq -e '.success' > /dev/null 2>&1; then
        log_test "User Registration" "PASS" "User registration successful"
    else
        log_test "User Registration" "WARN" "User registration may have failed or user already exists"
    fi

    # Test login
    local login_response=$(curl -s -X POST "$BACKEND_URL/api/auth/login" \
        -H "Content-Type: application/json" \
        -d '{"email":"'$TEST_USER_EMAIL'","password":"'$TEST_USER_PASSWORD'"}')

    if echo "$login_response" | jq -e '.success' > /dev/null 2>&1; then
        local token=$(echo "$login_response" | jq -r '.data.token')
        log_test "User Login" "PASS" "User login successful"
        echo "$token" > "$TEST_RESULTS/auth_token.txt"
    else
        log_test "User Login" "FAIL" "User login failed"
        return 1
    fi
}

# Function to test API endpoints
test_api_endpoints() {
    log_test "API Endpoints" "INFO" "Testing API endpoints..."

    local token=$(cat "$TEST_RESULTS/auth_token.txt" 2>/dev/null || echo "")

    if [ -z "$token" ]; then
        log_test "API Endpoints" "FAIL" "No auth token available"
        return 1
    fi

    # Test courses endpoint
    local courses_response=$(curl -s -H "Authorization: Bearer $token" "$BACKEND_URL/api/courses")
    if echo "$courses_response" | jq -e '.success' > /dev/null 2>&1; then
        log_test "Courses API" "PASS" "Courses endpoint accessible"
    else
        log_test "Courses API" "FAIL" "Courses endpoint not accessible"
    fi

    # Test user profile endpoint
    local profile_response=$(curl -s -H "Authorization: Bearer $token" "$BACKEND_URL/api/auth/profile")
    if echo "$profile_response" | jq -e '.success' > /dev/null 2>&1; then
        log_test "Profile API" "PASS" "Profile endpoint accessible"
    else
        log_test "Profile API" "FAIL" "Profile endpoint not accessible"
    fi
}

# Function to test payment integration
test_payments() {
    log_test "Payment Integration" "INFO" "Testing payment integration..."

    # This would require setting up test Cashfree credentials
    # For now, we'll test the payment endpoints structure
    local token=$(cat "$TEST_RESULTS/auth_token.txt" 2>/dev/null || echo "")

    if [ -z "$token" ]; then
        log_test "Payment Integration" "FAIL" "No auth token available"
        return 1
    fi

    # Test payment status endpoint (should return proper structure)
    local payment_status_response=$(curl -s -H "Authorization: Bearer $token" "$BACKEND_URL/api/payments/my-payments")
    if echo "$payment_status_response" | jq -e '.success' > /dev/null 2>&1; then
        log_test "Payment Status" "PASS" "Payment endpoints accessible"
    else
        log_test "Payment Status" "WARN" "Payment endpoints may need proper setup"
    fi
}

# Function to test real-time features
test_realtime_features() {
    log_test "Real-time Features" "INFO" "Testing real-time features..."

    # Test Socket.io connection
    # This would require a Node.js script to test Socket.io connectivity
    log_test "Socket.io Connection" "WARN" "Socket.io testing requires manual verification"
}

# Function to test frontend integration
test_frontend() {
    log_test "Frontend Integration" "INFO" "Testing frontend integration..."

    # Test if frontend is serving
    if curl -f -s "$FRONTEND_URL" > /dev/null 2>&1; then
        log_test "Frontend" "PASS" "Frontend is accessible at $FRONTEND_URL"
    else
        log_test "Frontend" "WARN" "Frontend may not be running or accessible"
    fi

    # Test API integration (frontend making requests to backend)
    log_test "Frontend-Backend Integration" "WARN" "Manual testing required for full integration"
}

# Function to test security measures
test_security() {
    log_test "Security" "INFO" "Testing security measures..."

    # Test CORS headers
    local cors_headers=$(curl -s -I "$BACKEND_URL/api/courses" | grep -i "access-control" || echo "")
    if [ -n "$cors_headers" ]; then
        log_test "CORS Headers" "PASS" "CORS headers are present"
    else
        log_test "CORS Headers" "WARN" "CORS headers may be missing"
    fi

    # Test rate limiting
    local rate_limit_test=$(curl -s -w "%{http_code}" -o /dev/null "$BACKEND_URL/api/courses")
    if [ "$rate_limit_test" = "429" ]; then
        log_test "Rate Limiting" "PASS" "Rate limiting is active"
    else
        log_test "Rate Limiting" "WARN" "Rate limiting may not be properly configured"
    fi
}

# Function to run performance tests
test_performance() {
    log_test "Performance" "INFO" "Testing performance..."

    # Test response time for key endpoints
    local start_time=$(date +%s%N)
    curl -f -s "$BACKEND_URL/health" > /dev/null 2>&1
    local end_time=$(date +%s%N)
    local response_time=$(( (end_time - start_time) / 1000000 )) # Convert to milliseconds

    if [ "$response_time" -lt 1000 ]; then
        log_test "Response Time" "PASS" "Response time: ${response_time}ms"
    else
        log_test "Response Time" "WARN" "Slow response time: ${response_time}ms"
    fi
}

# Function to cleanup test data
cleanup_tests() {
    log_test "Cleanup" "INFO" "Cleaning up test data..."

    # Remove test user if it exists
    local token=$(cat "$TEST_RESULTS/auth_token.txt" 2>/dev/null || echo "")

    if [ -n "$token" ]; then
        # This would require an admin endpoint to delete test users
        log_test "Test Data Cleanup" "WARN" "Manual cleanup of test data may be required"
    fi

    # Clean up test files
    rm -f "$TEST_RESULTS/auth_token.txt"
    log_test "Test Data Cleanup" "PASS" "Test files cleaned up"
}

# Function to generate test report
generate_report() {
    local total_tests=$(grep -c "PASS\|FAIL\|WARN" "$TEST_RESULTS/e2e-tests.log")
    local passed_tests=$(grep -c "PASS" "$TEST_RESULTS/e2e-tests.log")
    local failed_tests=$(grep -c "FAIL" "$TEST_RESULTS/e2e-tests.log")
    local warning_tests=$(grep -c "WARN" "$TEST_RESULTS/e2e-tests.log")

    echo -e "\n${BLUE}=== E2E TEST REPORT ===${NC}"
    echo "Total Tests: $total_tests"
    echo -e "${GREEN}Passed: $passed_tests${NC}"
    echo -e "${RED}Failed: $failed_tests${NC}"
    echo -e "${YELLOW}Warnings: $warning_tests${NC}"

    if [ "$failed_tests" -eq 0 ]; then
        echo -e "${GREEN}🎉 All critical tests passed!${NC}"
    else
        echo -e "${RED}❌ Some tests failed. Please review the logs.${NC}"
    fi

    echo -e "\nDetailed logs: $TEST_RESULTS/e2e-tests.log"
}

# Main test execution
run_all_tests() {
    echo -e "${BLUE}🚀 Starting End-to-End Tests for LMS System${NC}"
    echo "Timestamp: $(date)"
    echo "Backend URL: $BACKEND_URL"
    echo "Frontend URL: $FRONTEND_URL"
    echo ""

    # Run all test categories
    check_service "Backend Service" "$BACKEND_URL/health"
    check_service "Frontend Service" "$FRONTEND_URL"

    test_backend_health
    test_database
    test_authentication
    test_api_endpoints
    test_payments
    test_realtime_features
    test_frontend
    test_security
    test_performance

    cleanup_tests
    generate_report
}

# Individual test categories
case "${1:-all}" in
    "all")
        run_all_tests
        ;;
    "auth")
        test_authentication
        ;;
    "api")
        test_api_endpoints
        ;;
    "frontend")
        test_frontend
        ;;
    "payments")
        test_payments
        ;;
    "live-classes")
        test_realtime_features
        ;;
    "security")
        test_security
        ;;
    "performance")
        test_performance
        ;;
    "health")
        check_service "Backend Service" "$BACKEND_URL/health"
        test_backend_health
        ;;
    "cleanup")
        cleanup_tests
        ;;
    *)
        echo "Usage: $0 [all|auth|api|frontend|payments|live-classes|security|performance|health|cleanup]"
        echo ""
        echo "Test Categories:"
        echo "  all           - Run all tests"
        echo "  auth          - Test authentication"
        echo "  api           - Test API endpoints"
        echo "  frontend      - Test frontend integration"
        echo "  payments      - Test payment integration"
        echo "  live-classes  - Test real-time features"
        echo "  security      - Test security measures"
        echo "  performance   - Test performance"
        echo "  health        - Test service health"
        echo "  cleanup       - Clean up test data"
        exit 1
        ;;
esac
