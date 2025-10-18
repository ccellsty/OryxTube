#!/bin/bash

# Health check for OryxTube services

check_service() {
    service=$1
    if systemctl is-active --quiet $service; then
        echo "✅ $service is running"
        return 0
    else
        echo "❌ $service is not running"
        return 1
    fi
}

check_port() {
    port=$1
    if netstat -tuln | grep ":$port " > /dev/null; then
        echo "✅ Port $port is listening"
        return 0
    else
        echo "❌ Port $port is not listening"
        return 1
    fi
}

echo "🔍 OryxTube Health Check - $(date)"

# Check services
check_service nginx
check_service mongod
check_service oryxtube-backend

# Check ports
check_port 80
check_port 443
check_port 5000
check_port 27017

# Check disk space
echo "💾 Disk space:"
df -h /opt/oryxtube

# Check memory usage
echo "🧠 Memory usage:"
free -h

# Check recent errors
echo "📋 Recent errors:"
journalctl -u oryxtube-backend --since "1 hour ago" | grep -i error | tail -5