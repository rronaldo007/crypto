#!/bin/bash

# Docker startup script for Gas Tracker with cleanup

echo "Starting Gas Tracker with Docker..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "Docker is not running. Please start Docker first."
    exit 1
fi

# Comprehensive cleanup
echo "Cleaning up Docker environment..."

# Stop and remove all project containers
docker-compose down --remove-orphans

# Remove any stopped containers
docker container prune -f

# Remove unused images
docker image prune -f

# Remove unused volumes (optional - keeps your data)
# Uncomment next line if you want to clean volumes too
# docker volume prune -f

# Remove unused networks
docker network prune -f

echo "Docker cleanup complete."
echo ""

# Build and start services in foreground
echo "Building and starting containers..."
echo "Press Ctrl+C to stop all services"
echo ""

# Run in foreground so you can see all logs
docker-compose up --build