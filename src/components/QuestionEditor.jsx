import { useState } from 'react';
import { Form, Button, Row, Col, InputGroup } from 'react-bootstrap';
import { Icon } from '@iconify/react';

export default function QuestionEditor({ question, onUpdate, onDelete }) {
  const [currentQuestion, setCurrentQuestion] = useState(question);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentQuestion(prev => ({ ...prev, [name]: value }));
    onUpdate({ ...currentQuestion, [name]: value });
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index] = value;
    setCurrentQuestion(prev => ({ ...prev, options: newOptions }));
    onUpdate({ ...currentQuestion, options: newOptions });
  };

  const addOption = () => {
    const newOptions = [...currentQuestion.options, ''];
    setCurrentQuestion(prev => ({ ...prev, options: newOptions }));
    onUpdate({ ...currentQuestion, options: newOptions });
  };

  const removeOption = (index) => {
    const newOptions = currentQuestion.options.filter((_, i) => i !== index);
    setCurrentQuestion(prev => ({ ...prev, options: newOptions }));
    onUpdate({ ...currentQuestion, options: newOptions });
  };

  return (
    <div className="mb-4 p-3 border rounded">
      <Form.Group className="mb-3">
        <Form.Label>Question Type</Form.Label>
        <Form.Select 
          name="type" 
          value={currentQuestion.type} 
          onChange={handleChange}
        >
          <option value="mcq">Multiple Choice (MCQ)</option>
          <option value="short">Short Answer</option>
          <option value="long">Long Answer</option>
        </Form.Select>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Question Text</Form.Label>
        <Form.Control
          as="textarea"
          rows={2}
          name="text"
          value={currentQuestion.text}
          onChange={handleChange}
          placeholder="Enter the question"
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Marks</Form.Label>
        <Form.Control
          type="number"
          name="marks"
          value={currentQuestion.marks}
          onChange={handleChange}
          placeholder="Enter marks"
          min="1"
        />
      </Form.Group>

      {currentQuestion.type === 'mcq' && (
        <Form.Group className="mb-3">
          <Form.Label>Options</Form.Label>
          {currentQuestion.options.map((option, index) => (
            <InputGroup className="mb-2" key={index}>
              <Form.Control
                value={option}
                onChange={(e) => handleOptionChange(index, e.target.value)}
                placeholder={`Option ${index + 1}`}
              />
              <Button variant="outline-danger" onClick={() => removeOption(index)}>
                <Icon icon="mdi:trash" />
              </Button>
            </InputGroup>
          ))}
          <Button variant="outline-primary" onClick={addOption}>
            <Icon icon="mdi:plus-circle" className="me-1" /> Add Option
          </Button>
        </Form.Group>
      )}

      <div className="d-flex justify-content-end">
        <Button variant="danger" onClick={onDelete}>
          <Icon icon="mdi:trash" className="me-1" /> Delete Question
        </Button>
      </div>
    </div>
  );
}