require('dotenv').config();
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

const NVIDIA_API_KEY = process.env.ANTHROPIC_API_KEY;

app.use(express.json());

app.post('/api/classify', async (req, res) => {
  const { text, categories } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }

  if (!categories || !Array.isArray(categories) || categories.length === 0) {
    return res.status(400).json({ error: 'Categories array is required' });
  }

  try {
    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'meta/llama-3.1-8b-instruct',
        messages: [{
          role: 'user',
          content: `Classify the following text into one of these categories: ${categories.join(', ')}.

Text: "${text}"

Respond with ONLY the category name, nothing else.`
        }],
        temperature: 0.1,
        max_tokens: 50
      })
    });

    const responseText = await response.text();
    console.log('NVIDIA API response:', responseText);

    if (!response.ok) {
      console.error('NVIDIA API error:', responseText);
      return res.status(500).json({ error: 'Failed to classify text', details: responseText });
    }

    const data = JSON.parse(responseText);
    const category = data.choices[0].message.content.trim();
    res.json({ category, text });
  } catch (error) {
    console.error('Classification error:', error);
    res.status(500).json({ error: 'Failed to classify text' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Text classifier running on http://localhost:${PORT}`);
});
