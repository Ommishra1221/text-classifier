# Text Classification API

A REST API that classifies input text into categories — **Complaint, Query, Feedback, or Other** — using the NVIDIA AI model (GLM-4.7).

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **AI Model:** GLM-4.7 via NVIDIA Build API

---

## Project Structure
text-classifier/
├── src/
│   ├── controllers/
│   │   └── classifyController.js
│   ├── services/
│   │   └── classifyService.js
│   └── routes/
│       └── classify.js
├── .gitignore
├── app.js
├── package.json
└── README.md

---

## Environment Setup

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/text-classifier-api.git
cd text-classifier-api
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory:
NVIDIA_API_KEY=your_api_key_here
PORT=3000

> Get your API key from: https://build.nvidia.com

### 4. Run the server
```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

Server will start at: `http://localhost:3000`

---

## API Reference

### POST `/api/classify`

Classifies the given text into one of four categories.

**Request Body:**
```json
{
  "text": "Your text string here"
}
```

**Success Response (200):**
```json
{
  "input": "My order has been delayed for 2 weeks and nobody is responding!",
  "category": "Complaint",
  "confidence": 0.95,
  "reasoning": "The user is clearly expressing dissatisfaction about a delayed order and lack of response."
}
```

**Error Response (400):**
```json
{
  "error": "Field 'text' is required and must be a non-empty string."
}
```

---

## Categories

| Category | Description |
|---|---|
| Complaint | User is unhappy, reporting a problem, or expressing dissatisfaction |
| Query | User is asking a question or requesting information |
| Feedback | User is giving an opinion, suggestion, or review |
| Other | Doesn't fit any of the above categories |

---

## Example API Calls

**Using curl:**
```bash
curl -X POST http://localhost:3000/api/classify \
  -H "Content-Type: application/json" \
  -d '{"text": "My order has been delayed for 2 weeks and nobody is responding!"}'
```

**Using Postman:**
- Method: `POST`
- URL: `http://localhost:3000/api/classify`
- Body: `raw` → `JSON`
- Paste the request body and hit Send

---

## How AI is Used

This project uses the **NVIDIA Build API** with the **GLM-4.7** model for text classification.

- The input text is sent to GLM-4.7 via NVIDIA's OpenAI-compatible API endpoint
- The model is prompted to return a strict JSON response with a `category` and `reasoning`
- Since the model does not return raw confidence scores, confidence is derived from signal words in the reasoning:
  - Words like *"clearly", "definitely"* → `0.95`
  - Words like *"possibly", "might"* → `0.65`
  - Default fallback → `0.80`

**API Endpoint used:**
https://integrate.api.nvidia.com/v1/chat/completions

---

## Error Handling

| Scenario | Status Code | Message |
|---|---|---|
| Missing or empty `text` field | 400 | Field 'text' is required |
| Text exceeds 2000 characters | 400 | Text must be 2000 characters or fewer |
| Server/AI error | 500 | Internal server error |

---

## License

MIT