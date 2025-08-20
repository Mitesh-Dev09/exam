import { v4 as uuidv4 } from 'uuid';

const PAPERS_KEY = 'savedPapers';

export const getSavedPapers = () => {
  const saved = localStorage.getItem(PAPERS_KEY);
  return saved ? JSON.parse(saved) : [];
};

export const savePaper = (paper) => {
  const papers = getSavedPapers();
  const existingIndex = papers.findIndex(p => p.id === paper.id);
  
  if (existingIndex >= 0) {
    // Update existing paper
    papers[existingIndex] = {
      ...papers[existingIndex],
      ...paper,
      updatedAt: new Date().toISOString()
    };
  } else {
    // Create new paper
    papers.push({ 
      ...paper, 
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
  
  localStorage.setItem(PAPERS_KEY, JSON.stringify(papers));
};

export const deletePaper = (id) => {
  const papers = getSavedPapers().filter(p => p.id !== id);
  localStorage.setItem(PAPERS_KEY, JSON.stringify(papers));
};

export const getPaperById = (id) => {
  return getSavedPapers().find(p => p.id === id);
};

export const getAllQuestions = () => {
  const papers = getSavedPapers();
  const allQuestions = [];
  
  papers.forEach(paper => {
    paper.questions.forEach(question => {
      allQuestions.push({
        ...question,
        paperTitle: paper.title,
        paperId: paper.id,
        paperSubject: paper.subject
      });
    });
  });
  
  return allQuestions.reverse();
};

export const deleteQuestionFromPaper = (paperId, questionId) => {
  const papers = getSavedPapers();
  const paperIndex = papers.findIndex(p => p.id === paperId);
  
  if (paperIndex >= 0) {
    const updatedQuestions = papers[paperIndex].questions.filter(q => q.id !== questionId);
    papers[paperIndex].questions = updatedQuestions;
    papers[paperIndex].updatedAt = new Date().toISOString();
    localStorage.setItem(PAPERS_KEY, JSON.stringify(papers));
    return true;
  }
  
  return false;
};