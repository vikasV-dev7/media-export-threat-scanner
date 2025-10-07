// server/routes/scanRoutes.js
const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { analyzeMessages } = require('../services/analyzer');

// Analyze messages
router.post('/:platform', async (req, res) => {
  try {
    const { platform } = req.params;
    const { filePath, messages: providedMessages } = req.body;

    let messages = [];

    // If client provided parsed messages directly, use them
    if (Array.isArray(providedMessages) && providedMessages.length > 0) {
      messages = providedMessages.map((m) => ({
        sender: m.sender || 'Unknown',
        content: m.content || '',
        timestamp: m.timestamp || Date.now(),
        type: m.type || 'text',
      }));
    } else {
      // Otherwise expect a file path to an upload on disk
      if (!filePath || !fs.existsSync(filePath)) {
        return res.status(400).json({ error: 'Invalid file path or no messages provided' });
      }

      // Read and parse file based on platform
      const fileExt = path.extname(filePath).toLowerCase();

      if (fileExt === '.json') {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        messages = parsePlatformData(data, platform);
      } else if (fileExt === '.txt') {
        const data = fs.readFileSync(filePath, 'utf8');
        messages = parseTextData(data, platform);
      } else {
        return res.status(400).json({ error: 'Unsupported file format' });
      }
    }

    // Analyze messages
    const results = await analyzeMessages(messages, platform);

    res.json({
      platform,
      totalMessages: messages.length,
      results,
      summary: generateSummary(results),
    });

  } catch (error) {
    console.error('Scan error:', error);
    res.status(500).json({ error: 'Failed to analyze messages' });
  }
});

function parsePlatformData(data, platform) {
  switch (platform) {
    case 'instagram':
      return parseInstagramData(data);
    case 'whatsapp':
      return parseWhatsAppData(data);
    case 'telegram':
      return parseTelegramData(data);
    default:
      return [];
  }
}

function parseInstagramData(data) {
  const messages = [];
  if (data.messages) {
    data.messages.forEach(msg => {
      messages.push({
        sender: msg.sender_name || 'Unknown',
        content: msg.content || '',
        timestamp: msg.timestamp_ms || Date.now(),
        type: msg.type || 'text'
      });
    });
  }
  return messages;
}

function parseWhatsAppData(data) {
  const messages = [];
  const lines = data.split('\n');
  lines.forEach(line => {
    const match = line.match(/\[(\d{1,2}\/\d{1,2}\/\d{2,4}, \d{1,2}:\d{2}:\d{2})\] ([^:]+): (.+)/);
    if (match) {
      messages.push({
        sender: match[2],
        content: match[3],
        timestamp: new Date(match[1]).getTime(),
        type: 'text'
      });
    }
  });
  return messages;
}

function parseTelegramData(data) {
  const messages = [];
  if (data.messages) {
    data.messages.forEach(msg => {
      messages.push({
        sender: msg.from || 'Unknown',
        content: msg.text || '',
        timestamp: msg.date_unixtime * 1000 || Date.now(),
        type: msg.type || 'text'
      });
    });
  }
  return messages;
}

function parseTextData(data, platform) {
  // Generic text parser
  const messages = [];
  const lines = data.split('\n').filter(line => line.trim());
  
  lines.forEach(line => {
    messages.push({
      sender: 'Unknown',
      content: line.trim(),
      timestamp: Date.now(),
      type: 'text'
    });
  });
  
  return messages;
}

function generateSummary(results) {
  const summary = {
    totalMessages: results?.length || 0,
    totalThreats: 0,
    highRisk: 0,
    mediumRisk: 0,
    lowRisk: 0,
    categories: {},
  };

  (results || []).forEach((r) => {
    if (!r.analysis?.threats) return;
    summary.totalThreats += r.analysis.threats.length;
    r.analysis.threats.forEach((t) => {
      summary[t.severity]++;
      summary.categories[t.category] = (summary.categories[t.category] || 0) + 1;
    });
  });

  return summary;
}

module.exports = router;