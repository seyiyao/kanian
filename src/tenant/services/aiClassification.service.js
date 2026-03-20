// 📁 src/tenant/services/aiClassification.service.js
const OpenAI = require('openai');
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

exports.classifyTicket = async (ticket) => {
  const prompt = `
    Analysiere den folgenden Tickettext und gib zurück:
    { "kategorie": "...", "team": "..." }
    ---
    Titel: ${ticket.title}
    Beschreibung: ${ticket.description}
  `;
  const res = await client.responses.create({
    model: 'gpt-4.1-mini',
    input: prompt
  });
  const json = JSON.parse(res.output_text || '{}');
  return json;
};
