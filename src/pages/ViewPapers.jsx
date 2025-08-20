import { useState, useEffect } from 'react';
import { Table, Button, Container, Modal, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { getSavedPapers, deletePaper } from '../utils/storage';
import { generatePdf } from '../utils/pdfGenerator';
import { Icon } from '@iconify/react';

export default function ViewPapers() {
  const [papers, setPapers] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [paperToDelete, setPaperToDelete] = useState(null);
  const [alert, setAlert] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadPapers = () => {
      try {
        const savedPapers = getSavedPapers();
        setPapers(savedPapers);
      } catch (error) {
        console.error("Failed to load papers:", error);
        setAlert({ variant: 'danger', message: 'Failed to load papers' });
      }
    };
    loadPapers();
  }, []);

  const handleDeleteClick = (paper) => {
    setPaperToDelete(paper);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (!paperToDelete) {
      setShowDeleteModal(false);
      return;
    }

    try {
      deletePaper(paperToDelete.id);
      const updatedPapers = getSavedPapers();
      setPapers(updatedPapers);
      setAlert({ 
        variant: 'success', 
        message: `Paper "${paperToDelete.title}" deleted successfully`
      });
    } catch (error) {
      console.error("Delete failed:", error);
      setAlert({ 
        variant: 'danger', 
        message: 'Failed to delete paper' 
      });
    } finally {
      setShowDeleteModal(false);
      setPaperToDelete(null);
    }
  };

  const handleGeneratePdf = (paper) => {
    try {
      generatePdf(paper);
      setAlert({ 
        variant: 'info', 
        message: `PDF generated for ${paper.title}`
      });
    } catch (error) {
      console.error("PDF generation failed:", error);
      setAlert({ 
        variant: 'danger', 
        message: 'Failed to generate PDF' 
      });
    }
  };

  // const handleEditPaper = (paperId) => {
  //   try {
  //     navigate(`/create-paper/${paperId}`);
  //   } catch (error) {
  //     console.error("Navigation failed:", error);
  //     setAlert({ variant: 'danger', message: 'Failed to open editor' });
  //   }
  // };

  return (
    <>
      <Header />
      <Container className="mt-4">
        <h2 className="mb-4">
          <Icon icon="mdi:file-document-multiple" className="me-2" />
          Saved Papers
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
        
        {papers.length === 0 ? (
          <div className="text-center py-5">
            <p>No papers saved yet.</p>
            <Button 
              variant="primary"
              onClick={() => navigate('/create-paper')}
            >
              <Icon icon="mdi:file-plus" className="me-1" /> Create New Paper
            </Button>
          </div>
        ) : (
          <div className="table-responsive">
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Questions</th>
                  <th>Total Marks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {papers.map((paper) => (
                  <tr key={String(paper.id)}>
                    <td>{paper.title}</td>
                    <td>{paper.subject}</td>
                    <td>{paper.date}</td>
                    <td>{paper.questions.length}</td>
                    <td>{paper.totalMarks}</td>
                    <td>
                      <Button 
                        variant="outline-primary" 
                        size="sm" 
                        className="me-2 mb-1"
                        onClick={() => handleGeneratePdf(paper)}
                      >
                        <Icon icon="mdi:download" className="me-1" /> PDF
                      </Button>
                      {/* <Button 
                        variant="outline-secondary" 
                        size="sm" 
                        className="me-2 mb-1"
                        onClick={() => handleEditPaper(paper.id)}
                      > */}
                        {/* <Icon icon="mdi:pencil" className="me-1" /> Edit
                      </Button> */}
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        className="mb-1"
                        onClick={() => handleDeleteClick(paper)}
                      >
                        <Icon icon="mdi:trash" className="me-1" /> Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
        
        <Modal 
          show={showDeleteModal} 
          onHide={() => setShowDeleteModal(false)} 
          centered
          backdrop="static"
        >
          <Modal.Header closeButton>
            <Modal.Title>Confirm Delete</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            Are you sure you want to delete the paper "{paperToDelete?.title}"?
          </Modal.Body>
          <Modal.Footer>
            <Button 
              variant="secondary" 
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button 
              variant="danger" 
              onClick={confirmDelete}
            >
              Delete
            </Button>
          </Modal.Footer>
        </Modal> 
      </Container>
    </>
  );
}