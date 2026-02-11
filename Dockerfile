FROM python:3.11-slim AS backend

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ backend/
COPY run.py .
COPY .env* ./

EXPOSE 5000
CMD ["python", "run.py"]

# ---

FROM node:20-alpine AS frontend-build

WORKDIR /app
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install
COPY frontend/ .
RUN npm run build

# --- Production image serving both ---

FROM python:3.11-slim

WORKDIR /app

# Install Python deps
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend
COPY backend/ backend/
COPY run.py .
COPY .env* ./

# Copy frontend build
COPY --from=frontend-build /app/build /app/frontend/build

EXPOSE 5000
CMD ["python", "run.py"]
