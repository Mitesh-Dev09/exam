import { Modal, Button } from 'react-bootstrap';

export default function PaperPreview({ paper, show, onHide }) {
  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Paper Preview</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="paper-preview">
          <h2 className="text-center">{paper.title}</h2>
          <p className="text-center"><strong>Date:</strong> {paper.date}</p>
          <p className="text-center"><strong>Total Marks:</strong> {paper.totalMarks}</p>
          <hr />
          
          <ol>
            {paper.questions.map((question, index) => (
              <li key={index} className="mb-4">
                <div dangerouslySetInnerHTML={{ __html: question.text }} />
                <p><strong>Marks:</strong> {question.marks}</p>
                
                {question.type === 'mcq' && (
                  <ul>
                    {question.options.map((option, optIndex) => (
                      <li key={optIndex}>{option}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
}