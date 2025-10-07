// server/routes/exportRoutes.js
const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const { Parser } = require('json2csv');
const fs = require('fs');

// Export CSV
router.post('/csv', async (req, res) => {
  try {
    const { results } = req.body;
    
    const fields = [
      { label: 'Timestamp', value: 'timestamp' },
      { label: 'Sender', value: 'sender' },
      { label: 'Content', value: 'content' },
      { label: 'Risk Level', value: 'analysis.riskLevel' },
      { label: 'Threats', value: row => row.analysis.threats.map(t => t.category).join(', ') },
      { label: 'Confidence', value: row => Math.max(...row.analysis.threats.map(t => t.confidence), 0) }
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(results);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=threat-analysis.csv');
    res.send(csv);

  } catch (error) {
    res.status(500).json({ error: 'Failed to generate CSV' });
  }
});

// Export JSON
router.post('/json', async (req, res) => {
  try {
    const { results } = req.body;
    
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename=threat-analysis.json');
    res.send(JSON.stringify(results, null, 2));

  } catch (error) {
    res.status(500).json({ error: 'Failed to generate JSON' });
  }
});

// Export PDF
router.post('/pdf', async (req, res) => {
  try {
    const { results, summary } = req.body;
    
    const doc = new PDFDocument();
    const filename = `threat-analysis-${Date.now()}.pdf`;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    
    doc.pipe(res);
    
    // Title
    doc.fontSize(20).text('Media Export Threat Analysis Report', 100, 100);
    doc.moveDown();
    
    // Summary
    doc.fontSize(14).text('Summary', 100, 150);
    doc.fontSize(10);
    doc.text(`Total Messages: ${summary.totalMessages || 0}`);
    doc.text(`Total Threats: ${summary.totalThreats || 0}`);
    doc.text(`High Risk: ${summary.highRisk || 0}`);
    doc.text(`Medium Risk: ${summary.mediumRisk || 0}`);
    doc.text(`Low Risk: ${summary.lowRisk || 0}`);
    doc.moveDown();
    
    // Detailed results
    doc.fontSize(14).text('Detailed Analysis');
    doc.moveDown();
    
    results.forEach((result, index) => {
      if (result.analysis.threats.length > 0) {
        doc.fontSize(10);
        doc.text(`Message ${index + 1}:`, { underline: true });
        doc.text(`Sender: ${result.sender}`);
        doc.text(`Content: ${result.content}`);
        doc.text(`Risk Level: ${result.analysis.riskLevel}`);
        
        result.analysis.threats.forEach(threat => {
          doc.text(`- ${threat.category} (${threat.severity}) - Confidence: ${(threat.confidence * 100).toFixed(1)}%`);
        });
        
        doc.moveDown();
      }
    });
    
    doc.end();

  } catch (error) {
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

module.exports = router;