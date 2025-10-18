#!/bin/bash

set -e

echo "🚀 Starting OryxTube deployment on Google Cloud VM..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install dependencies
echo "📥 Installing system dependencies..."
sudo apt install -y curl wget git build-essential nginx
sudo apt install -y ffmpeg python3-certbot-nginx

# Install Node.js 18
echo "📥 Installing Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MongoDB
echo "📥 Installing MongoDB..."
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org

# Start and enable MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Create application directory
echo "📁 Setting up application directory..."
sudo mkdir -p /opt/oryxtube
sudo chown $USER:$USER /opt/oryxtube
cd /opt/oryxtube

# Clone your repository (replace with your actual repo)
echo "📥 Cloning application code..."
git clone https://github.com/your-username/oryxtube.git .
# If using private repo, set up SSH keys first

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install --production

# Install frontend dependencies and build
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install --production
npm run build

# Create upload directories
echo "📁 Creating upload directories..."
cd ..
mkdir -p uploads/videos uploads/thumbnails uploads/videos/hls
chmod -R 755 uploads

# Create environment file
echo "🔧 Creating environment configuration..."
cat > /opt/oryxtube/backend/.env << EOF
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://localhost:27017/oryxtube
JWT_SECRET=your_super_secure_jwt_secret_key_here_change_this
JWT_EXPIRES_IN=30d
UPLOAD_LIMIT=500mb
EOF

# Create systemd service for backend
echo "🔧 Creating backend service..."
sudo tee /etc/systemd/system/oryxtube-backend.service > /dev/null << EOF
[Unit]
Description=OryxTube Backend Service
After=network.target mongod.service

[Service]
Type=simple
User=$USER
WorkingDirectory=/opt/oryxtube/backend
ExecStart=/usr/bin/npm start
Restart=on-failure
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

# Configure Nginx
echo "🔧 Configuring Nginx..."
sudo tee /etc/nginx/sites-available/oryxtube > /dev/null << EOF
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    # Frontend
    location / {
        root /opt/oryxtube/frontend/dist;
        index index.html;
        try_files \$uri \$uri/ /index.html;
    }
    
    # Backend API
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
    
    # Uploads (videos and thumbnails)
    location /uploads/ {
        alias /opt/oryxtube/uploads/;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
}

# Redirect HTTP to HTTPS (uncomment after SSL setup)
# server {
#     listen 80;
#     server_name your-domain.com www.your-domain.com;
#     return 301 https://\$server_name\$request_uri;
# }
EOF

# Enable Nginx site
sudo ln -sf /etc/nginx/sites-available/oryxtube /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Start services
echo "🚀 Starting services..."
sudo systemctl daemon-reload
sudo systemctl enable oryxtube-backend
sudo systemctl start oryxtube-backend
sudo systemctl restart nginx

echo "✅ Deployment completed!"
echo "🌐 Your OryxTube should be accessible at: http://$(curl -s ifconfig.me)"
echo "📊 Check service status: sudo systemctl status oryxtube-backend"
echo "📝 Check logs: sudo journalctl -u oryxtube-backend -f"