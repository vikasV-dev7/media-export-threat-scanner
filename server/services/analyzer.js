// server/services/analyzer.js
const natural = require('natural');
const tokenizer = new natural.WordTokenizer();

// Threat patterns and keywords
const threatPatterns = {
  drugs: {
    keywords: ['drug', 'cocaine', 'marijuana', 'weed', 'meth', 'heroin', 'pills', 'xanax', 'mdma', 'ecstasy'],
    regex: /\b(drug|coke|meth|weed|pills|xanax|mdma|ecstasy)\b/gi,
    severity: 'HIGH'
  },
  moneyLaundering: {
    keywords: ['launder', 'clean money', 'cash only', 'bitcoin', 'crypto', 'transfer', 'shell company'],
    regex: /\b(launder|clean money|cash only|bitcoin|shell company)\b/gi,
    severity: 'HIGH'
  },
  threats: {
    keywords: ['kill', 'hurt', 'threat', 'destroy', 'revenge', 'payback', 'watch your back'],
    regex: /\b(kill|hurt|destroy|revenge|payback)\b/gi,
    severity: 'HIGH'
  },
  cartel: {
    keywords: ['cartel', 'gang', 'mafia', 'organization', 'boss', 'connection', 'supplier'],
    regex: /\b(cartel|gang|mafia|boss|supplier)\b/gi,
    severity: 'MEDIUM'
  },
  taxEvasion: {
    keywords: ['tax evasion', 'hide income', 'offshore', 'cash payment', 'no receipt', 'under the table'],
    regex: /\b(tax evasion|hide income|offshore|under the table)\b/gi,
    severity: 'MEDIUM'
  }
};

async function analyzeMessages(messages, platform) {
  const results = [];

  for (const message of messages) {
    const analysis = await analyzeMessage(message);
    results.push({
      ...message,
      analysis
    });
  }

  return results;
}

async function analyzeMessage(message) {
  const threats = [];
  const content = message.content.toLowerCase();
  const words = tokenizer.tokenize(content);

  // Check against threat patterns
  for (const [category, pattern] of Object.entries(threatPatterns)) {
    const matches = content.match(pattern.regex);
    
    if (matches && matches.length > 0) {
      threats.push({
        category: category.charAt(0).toUpperCase() + category.slice(1),
        severity: pattern.severity,
        confidence: Math.min(0.9, 0.5 + (matches.length * 0.1)),
        matches: [...new Set(matches)],
        excerpt: generateExcerpt(content, matches)
      });
    }
  }

  // Additional analysis for suspicious patterns
  const suspiciousScore = calculateSuspiciousScore(content, words);
  
  return {
    threats,
    suspiciousScore,
    riskLevel: determineRiskLevel(threats, suspiciousScore),
    recommendations: generateRecommendations(threats)
  };
}

function calculateSuspiciousScore(content, words) {
  let score = 0;
  
  // Check for coded language
  if (content.includes('🔌') || content.includes('⚡')) score += 0.3;
  if (content.match(/\b\d{3}-\d{4}\b/)) score += 0.4; // Phone numbers
  if (content.match(/\$\d+/)) score += 0.2; // Money amounts
  if (words.length < 3 && content.match(/[a-z]/i)) score += 0.3; // Short cryptic messages
  
  return Math.min(1.0, score);
}

function determineRiskLevel(threats, suspiciousScore) {
  if (threats.some(t => t.severity === 'HIGH')) return 'HIGH';
  if (threats.length > 0 || suspiciousScore > 0.5) return 'MEDIUM';
  if (suspiciousScore > 0.2) return 'LOW';
  return 'CLEAR';
}

function generateExcerpt(content, matches) {
  const sentences = content.split(/[.!?]/);
  const relevantSentence = sentences.find(s => 
    matches.some(match => s.includes(match.toLowerCase()))
  );
  
  return relevantSentence ? relevantSentence.trim() : content.substring(0, 100) + '...';
}

function generateRecommendations(threats) {
  const recommendations = [];
  
  if (threats.some(t => t.category === 'Drugs')) {
    recommendations.push('Consider reporting drug-related content to authorities');
  }
  
  if (threats.some(t => t.category === 'MoneyLaundering')) {
    recommendations.push('Review financial transactions for suspicious activity');
  }
  
  if (threats.some(t => t.severity === 'HIGH')) {
    recommendations.push('Immediate attention required - high-risk content detected');
  }
  
  return recommendations;
}

module.exports = {
  analyzeMessages,
  analyzeMessage
};