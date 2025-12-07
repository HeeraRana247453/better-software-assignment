# ---------- Stage 1: build React (Vite) ----------
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

# Install dependencies
COPY frontend/package*.json ./
RUN npm install

# Copy source and build
COPY frontend/ .
RUN npm run build

# ---------- Stage 2: Python + Flask ----------
FROM python:3.11-slim
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Copy backend code
COPY backend/ ./backend

# Copy built frontend into backend/static so Flask can serve it
COPY --from=frontend-builder /app/frontend/dist ./backend/static

# Install Python deps
RUN pip install --no-cache-dir -r backend/requirements.txt

EXPOSE 5000

CMD ["python", "backend/app.py"]
