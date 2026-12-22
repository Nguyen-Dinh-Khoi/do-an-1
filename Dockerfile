FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
# The API key is NOT stored in the image. Pass it when running: -e GEMINI_API_KEY=...
CMD ["python", "server.py"]
