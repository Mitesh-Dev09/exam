import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export const generatePdf = (paper) => {
  const doc = new jsPDF();
  
  // Add watermark
  doc.setGState(new doc.GState({ opacity: 0.1 }));
  doc.setFontSize(60);
  doc.setTextColor(200);
  doc.text('SAMPLE', 105, 140, { angle: 45 });
  doc.setGState(new doc.GState({ opacity: 1 }));
  
  // Header
  doc.setFontSize(18);
  doc.setTextColor(40);
  doc.text(paper.title, 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text(`Subject: ${paper.subject}`, 14, 30);
  doc.text(`Date: ${paper.date}`, 14, 38);
  doc.text(`Total Marks: ${paper.totalMarks}`, 14, 46);
  
  // Instructions
  if (paper.instructions) {
    doc.setFontSize(11);
    doc.text('Instructions:', 14, 60);
    const instructions = doc.splitTextToSize(paper.instructions, 180);
    doc.text(instructions, 20, 70);
  }
  
  // Questions
  doc.setFontSize(12);
  let yPosition = paper.instructions ? 90 : 60;
  
  paper.questions.forEach((question, index) => {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFont('helvetica', 'bold');
    doc.text(`${index + 1}. ${question.text}`, 14, yPosition);
    doc.setFont('helvetica', 'normal');
    
    yPosition += 10;
    
    if (question.type === 'mcq') {
      question.options.forEach((option, optIndex) => {
        doc.text(`   ${String.fromCharCode(97 + optIndex)}) ${option}`, 20, yPosition);
        yPosition += 7;
      });
    }
    
    doc.text(`[${question.marks} marks]`, 180, yPosition - (question.type === 'mcq' ? 7 * question.options.length : 0));
    yPosition += 15;
  });
  
  // Footer with page numbers
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(10);
    doc.text(`Page ${i} of ${pageCount}`, 105, 287, { align: 'center' });
  }
  
  doc.save(`${paper.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${paper.date}.pdf`);
};