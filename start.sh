#!/bin/bash

# ATM CLI Application Startup Script
# This script starts the ATM CLI application using ts-node

echo "Starting ATM CLI Application..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "Error: npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "Error: Failed to install dependencies."
        exit 1
    fi
fi

# Check if ts-node is available
if ! command -v npx ts-node &> /dev/null; then
    echo "Installing ts-node..."
    npx ts-node --version
    if [ $? -ne 0 ]; then
        echo "Error: Failed to run ts-node."
        exit 1
    fi
fi

# Start the application
echo "Starting ATM CLI..."
npx ts-node src/index.ts

# Exit with the same code as the application
exit $?
