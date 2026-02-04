#!/bin/sh
set -e

echo "Preparing node_modules..."

# Fix ownership (volume is created as root)
chown -R 1003:1003 /app/node_modules || true

# If node_modules is empty or missing Angular builder → install
if [ ! -d "node_modules/@angular" ]; then
  echo "Installing npm dependencies..."
  su-exec appuser npm install
else
  echo "Dependencies already installed"
fi

# Drop privileges and start app
exec su-exec appuser "$@"
