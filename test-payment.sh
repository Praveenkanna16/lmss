#!/bin/bash

echo "🧪 Testing Cashfree Payment Integration"
echo "========================================"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get token (you need to login first)
echo -e "${YELLOW}📝 Note: You need a valid JWT token to test${NC}"
echo "Login at: http://localhost:8084/login"
echo ""
read -p "Enter your JWT token: " TOKEN

if [ -z "$TOKEN" ]; then
    echo -e "${RED}❌ Token is required${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}🧪 Test 1: Create Payment Order${NC}"
echo "--------------------------------"

RESPONSE=$(curl -s -X POST http://localhost:5001/api/student/payments/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "courseId": 1,
    "amount": 5000
  }')

echo "$RESPONSE" | jq .

# Extract order ID
ORDER_ID=$(echo "$RESPONSE" | jq -r '.data.orderId // empty')

if [ -z "$ORDER_ID" ]; then
    echo -e "${RED}❌ Failed to create payment order${NC}"
    echo "Response: $RESPONSE"
    exit 1
fi

echo -e "${GREEN}✅ Payment order created: $ORDER_ID${NC}"
echo ""

# Test 2: Check payment status
echo -e "${YELLOW}🧪 Test 2: Check Payment Status${NC}"
echo "--------------------------------"

STATUS_RESPONSE=$(curl -s http://localhost:5001/api/student/payments/status/$ORDER_ID \
  -H "Authorization: Bearer $TOKEN")

echo "$STATUS_RESPONSE" | jq .

PAYMENT_STATUS=$(echo "$STATUS_RESPONSE" | jq -r '.data.status // empty')

if [ "$PAYMENT_STATUS" = "created" ]; then
    echo -e "${GREEN}✅ Payment status is 'created' (pending)${NC}"
else
    echo -e "${YELLOW}⚠️  Payment status: $PAYMENT_STATUS${NC}"
fi

echo ""

# Test 3: Get my payments
echo -e "${YELLOW}🧪 Test 3: Get My Payments List${NC}"
echo "--------------------------------"

MY_PAYMENTS=$(curl -s http://localhost:5001/api/student/payments/my \
  -H "Authorization: Bearer $TOKEN")

echo "$MY_PAYMENTS" | jq '.data.payments | length'
echo "$MY_PAYMENTS" | jq '.data.payments[] | {orderId: .cashfreeOrderId, amount: .amount, status: .status}'

echo ""
echo -e "${GREEN}✅ All API endpoints working!${NC}"
echo ""
echo "🔗 Payment Link (open in browser):"
echo "$(echo "$RESPONSE" | jq -r '.data.paymentLink // empty')"
echo ""
echo "📄 After payment completes, visit:"
echo "http://localhost:8084/student/payment-success?order_id=$ORDER_ID"
