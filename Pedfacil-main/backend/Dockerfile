FROM python:3.11-slim

# System deps for some Python packages (cryptography, bcrypt, etc.)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Python dependencies first (better layer caching)
COPY requirements.txt .

# Emergentintegrations needs the extra index URL
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir \
      --extra-index-url https://d33sy5i8bnduwe.cloudfront.net/simple/ \
      -r requirements.txt

# Copy the rest of the backend
COPY . .

# Fly.io will set $PORT; default to 8001 locally
ENV PORT=8001
EXPOSE 8001

# Start uvicorn binding to 0.0.0.0 on $PORT
CMD ["sh", "-c", "uvicorn server:app --host 0.0.0.0 --port ${PORT:-8001}"]
