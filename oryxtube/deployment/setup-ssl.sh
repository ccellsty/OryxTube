#!/bin/bash

# Replace with your actual domain
DOMAIN="tube.oryxnode.com"
EMAIL="oryxnode@oryxnode.com"

echo "🔐 Setting up SSL certificate for $DOMAIN..."

# Install Certbot if not already installed
sudo apt update
sudo apt install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d $DOMAIN -d www.$DOMAIN --email $EMAIL --agree-tos --non-interactive

# Test automatic renewal
sudo certbot renew --dry-run

echo "✅ SSL certificate setup completed!"
echo "🔒 Your site is now accessible via HTTPS"