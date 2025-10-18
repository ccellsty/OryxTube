#!/bin/bash

# Backup script for OryxTube
BACKUP_DIR="/opt/backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="oryxtube_backup_$DATE.tar.gz"

echo "Starting backup: $BACKUP_FILE"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup MongoDB
mongodump --db oryxtube --out /tmp/mongodump

# Backup uploads and code
tar -czf $BACKUP_DIR/$BACKUP_FILE \
    /opt/oryxtube/uploads \
    /opt/oryxtube/backend \
    /opt/oryxtube/frontend/dist \
    /tmp/mongodump

# Cleanup
rm -rf /tmp/mongodump

# Keep only last 7 backups
ls -tp $BACKUP_DIR/oryxtube_backup_*.tar.gz | tail -n +8 | xargs -I {} rm -- {}

echo "Backup completed: $BACKUP_DIR/$BACKUP_FILE"