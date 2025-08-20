import { useState, useEffect } from 'react';
import { Form, Button, Container, Alert, Row, Col, Stack, ListGroup, Modal, Badge } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import Header from '../components/Header';
import QuestionList from '../components/QuestionList';
import PaperPreview from '../components/PaperPreview';
import { savePaper, getPaperById, getAllQuestions, deleteQuestionFromPaper } from '../utils/storage';
import { generatePdf } from '../utils/pdfGenerator';
import { v4 as uuidv4 } from 'uuid';

export default function CreatePaper() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [paper, setPaper] = useState({
    title: '',
    subject: '',
    date: new Date().toISOString().split('T')[0],
    instructions: '',
    questions: []
  });
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [alert, setAlert] = useState(null);
  const [recentQuestions, setRecentQuestions] = useState([]);
  const [showRecentQuestions, setShowRecentQuestions] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingQuestion, setDeletingQuestion] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  useEffect(() => {
    try {
      if (id) {
        setIsEditMode(true);
        const paperToEdit = getPaperById(id);
        if (paperToEdit) {
          setPaper(paperToEdit);
        } else {
          throw new Error('Paper not found');
        }
      }
      const questions = getAllQuestions().filter(q => !id || q.paperId !== id);
      setRecentQuestions(questions);
    } catch (error) {
      console.error("Error loading paper:", error);
      setAlert({ 
        variant: 'danger', 
        message: error.message || 'Failed to load paper' 
      });
    }
  }, [id]);

  const handlePaperChange = (e) => {
    const { name, value } = e.target;
    setPaper(prev => ({ ...prev, [name]: value }));
  };

  const handleQuestionsChange = (questions) => {
    setPaper(prev => ({ ...prev, questions }));
  };

  const calculateTotalMarks = () => {
    return paper.questions.reduce((total, question) => 
      total + parseInt(question.marks || 0), 0);
  };

  const validatePaper = () => {
    if (!paper.title.trim()) {
      return 'Paper title is required';
    }
    if (paper.questions.length === 0) {
      return 'At least one question is required';
    }
    for (const question of paper.questions) {
      if (!question.text.trim()) {
        return 'Question text cannot be empty';
      }
      if (question.type === 'mcq' && question.options.some(opt => !opt.trim())) {
        return 'MCQ options cannot be empty';
      }
    }
    return null;
  };

  const handleSave = () => {
    try {
      const error = validatePaper();
      if (error) {
        throw new Error(error);
      }
      
      const paperToSave = {
        ...paper,
        totalMarks: calculateTotalMarks(),
        updatedAt: new Date().toISOString()
      };
      
      savePaper(paperToSave);
      setAlert({ 
        variant: 'success', 
        message: isEditMode ? 'Paper updated successfully!' : 'Paper created successfully!'
      });
      setTimeout(() => navigate('/view-papers'), 1500);
    } catch (error) {
      console.error("Save failed:", error);
      setAlert({ 
        variant: 'danger', 
        message: error.message || 'Failed to save paper' 
      });
    }
  };

  const handlePreview = () => {
    try {
      const error = validatePaper();
      if (error) {
        throw new Error(error);
      }
      setShowPreview(true);
    } catch (error) {
      setAlert({ 
        variant: 'danger', 
        message: error.message 
      });
    }
  };

  const handleGeneratePdf = () => {
    try {
      const error = validatePaper();
      if (error) {
        throw new Error(error);
      }
      
      generatePdf({
        ...paper,
        totalMarks: calculateTotalMarks()
      });
      
      setAlert({ 
        variant: 'success', 
        message: 'PDF generated successfully' 
      });
    } catch (error) {
      console.error("PDF generation failed:", error);
      setAlert({
        variant: 'danger',
        message: error.message || 'Failed to generate PDF'
      });
    }
  };

  const addQuestionFromRecent = (question) => {
    const newQuestion = {
      id: uuidv4(),
      text: question.text,
      type: question.type,
      marks: question.marks,
      options: [...(question.options || [])],
      answer: question.answer
    };
    
    setPaper(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
    
    setAlert({
      variant: 'success',
      message: `Added question from "${question.paperTitle}"`
    });
  };

  const handleDeleteQuestion = async (question) => {
    try {
      setDeletingQuestion(question.id);
      const success = await deleteQuestionFromPaper(question.paperId, question.id);
      
      if (success) {
        setRecentQuestions(prev => 
          prev.filter(q => !(q.paperId === question.paperId && q.id === question.id))
        );
        setAlert({
          variant: 'success',
          message: `Question deleted from "${question.paperTitle}"`
        });
      } else {
        throw new Error('Failed to delete question');
      }
    } catch (error) {
      setAlert({
        variant: 'danger',
        message: error.message || 'Error deleting question'
      });
    } finally {
      setDeletingQuestion(null);
      setShowDeleteConfirm(null);
    }
  };

  const filteredRecentQuestions = recentQuestions.filter(q =>
    q.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.paperTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.paperSubject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <Header />
      <Container className="create-paper-container">
        <h2 className="page-title">
          <Icon icon={isEditMode ? "mdi:pencil" : "mdi:file-plus"} className="me-2" />
          {isEditMode ? `Editing: ${paper.title}` : 'Create New Paper'}
        </h2>
        
        {alert && (
          <Alert 
            variant={alert.variant} 
            onClose={() => setAlert(null)} 
            dismissible
            className="mt-3"
          >
            {alert.message}
          </Alert>
        )}
        
        <Form className="paper-form">
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Paper Title</Form.Label>
                <Form.Control
                  type="text"
                  name="title"
                  value={paper.title}
                  onChange={handlePaperChange}
                  placeholder="Enter paper title"
                  required
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Subject</Form.Label>
                <Form.Control
                  type="text"
                  name="subject"
                  value={paper.subject}
                  onChange={handlePaperChange}
                  placeholder="Enter subject"
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group className="mb-3">
                <Form.Label>Date</Form.Label>
                <Form.Control
                  type="date"
                  name="date"
                  value={paper.date}
                  onChange={handlePaperChange}
                  required
                />
              </Form.Group>
            </Col>
          </Row>
          
          <Form.Group className="mb-4">
            <Form.Label>Instructions</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="instructions"
              value={paper.instructions}
              onChange={handlePaperChange}
              placeholder="Enter instructions for students"
            />
          </Form.Group>
          
          <div className="mb-3 d-flex justify-content-between align-items-center">
            <h5>Questions ({paper.questions.length})</h5>
            <Button 
              variant="outline-secondary" 
              size="sm"
              onClick={() => setShowRecentQuestions(true)}
            >
              <Icon icon="mdi:history" className="me-1" />
              Add from Question Bank
            </Button>
          </div>
          
          <QuestionList 
            questions={paper.questions} 
            onQuestionsChange={handleQuestionsChange} 
          />
          
          <div className="action-buttons mt-4">
            <Stack direction="horizontal" gap={3} className="flex-wrap justify-content-between">
              <Button 
                variant="outline-primary" 
                onClick={handlePreview}
                disabled={paper.questions.length === 0}
                className="action-btn preview-btn"
              >
                <Icon icon="mdi:eye" className="me-1" /> 
                Preview Paper
              </Button>
              
              <Stack direction="horizontal" gap={2} className="action-btn-group">
                <Button 
                  variant="success" 
                  onClick={handleSave}
                  disabled={!paper.title || paper.questions.length === 0}
                  className="action-btn save-btn"
                >
                  <Icon icon="mdi:content-save" className="me-1" /> 
                  {isEditMode ? 'Update Paper' : 'Save Paper'}
                </Button>
                
                <Button 
                  variant="primary" 
                  onClick={handleGeneratePdf}
                  disabled={!paper.title || paper.questions.length === 0}
                  className="action-btn pdf-btn"
                >
                  <Icon icon="mdi:file-pdf-box" className="me-1" /> 
                  Generate PDF
                </Button>
              </Stack>
            </Stack>
          </div>
        </Form>
        
        <PaperPreview 
          paper={{
            ...paper,
            totalMarks: calculateTotalMarks()
          }} 
          show={showPreview} 
          onHide={() => setShowPreview(false)} 
        />
        
        {/* Question Bank Modal */}
        <Modal 
          show={showRecentQuestions} 
          onHide={() => setShowRecentQuestions(false)}
          size="lg"
          scrollable
        >
          <Modal.Header closeButton>
            <Modal.Title>Question Bank</Modal.Title>
            <Form.Control
              type="search"
              placeholder="Search questions..."
              onChange={(e) => setSearchTerm(e.target.value)}
              className="ms-2"
              style={{ width: '300px' }}
            />
          </Modal.Header>
          <Modal.Body>
            {filteredRecentQuestions.length === 0 ? (
              <div className="text-center py-4">
                <Icon icon="mdi:database-search" width={48} className="text-muted mb-2" />
                <p>No matching questions found</p>
              </div>
            ) : (
              <ListGroup variant="flush">
                {filteredRecentQuestions.map((question) => (
                  <ListGroup.Item 
                    key={`${question.paperId}-${question.id}`}
                    className="py-3"
                  >
                    <div className="d-flex justify-content-between align-items-start">
                      <div style={{ maxWidth: '80%' }} className="flex-grow-1">
                        <div className="fw-bold mb-1">{question.text}</div>
                        <div className="d-flex gap-2 mb-2">
                          <Badge bg="secondary" className="text-capitalize">
                            {question.type}
                          </Badge>
                          <Badge bg="info">
                            {question.marks} marks
                          </Badge>
                        </div>
                        <div className="small text-muted">
                          From: {question.paperTitle} ({question.paperSubject})
                        </div>
                      </div>
                      <div className="d-flex flex-column gap-2">
                        <Button 
                          variant="outline-primary" 
                          size="sm"
                          onClick={() => addQuestionFromRecent(question)}
                          className="text-nowrap"
                        >
                          <Icon icon="mdi:plus" /> Add
                        </Button>
                        <Button 
                          variant="outline-danger" 
                          size="sm"
                          onClick={() => setShowDeleteConfirm(question)}
                          disabled={deletingQuestion === question.id}
                          className="text-nowrap"
                        >
                          {deletingQuestion === question.id ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-1" />
                              Deleting...
                            </>
                          ) : (
                            <>
                              <Icon icon="mdi:delete" /> Remove
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </Modal.Body>
          <Modal.Footer>
            <small className="me-auto text-muted">
              Showing {filteredRecentQuestions.length} of {recentQuestions.length} questions
            </small>
            <Button 
              variant="secondary" 
              onClick={() => setShowRecentQuestions(false)}
            >
              Close
            </Button>
          </Modal.Footer>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal show={!!showDeleteConfirm} onHide={() => setShowDeleteConfirm(null)} centered>
          <Modal.Header closeButton>
            <Modal.Title>Confirm Deletion</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Are you sure you want to delete this question from "{showDeleteConfirm?.paperTitle}"?
            <div className="mt-2 fw-bold">{showDeleteConfirm?.text}</div>
            <div className="mt-2 small text-muted">
              This will permanently remove the question from the original paper.
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button 
              variant="danger" 
              onClick={() => handleDeleteQuestion(showDeleteConfirm)}
              disabled={deletingQuestion === showDeleteConfirm?.id}
            >
              {deletingQuestion === showDeleteConfirm?.id ? (
                <>
                  <span className="spinner-border spinner-border-sm me-1" />
                  Deleting...
                </>
              ) : (
                'Delete Question'
              )}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </>
  );
}