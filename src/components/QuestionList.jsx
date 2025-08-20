// import { useState } from 'react';
import { Button, Accordion } from 'react-bootstrap';
import { Icon } from '@iconify/react';
import QuestionEditor from './QuestionEditor';

export default function QuestionList({ questions, onQuestionsChange }) {
  const addQuestion = () => {
    const newQuestion = {
      id: crypto.randomUUID(), // More reliable unique ID
      type: 'mcq',
      text: '',
      marks: 1,
      options: ['', '']
    };
    onQuestionsChange([...questions, newQuestion]);
  };

  const updateQuestion = (updatedQuestion) => {
    const newQuestions = questions.map(q => 
      q.id === updatedQuestion.id ? updatedQuestion : q
    );
    onQuestionsChange(newQuestions);
  };

  const deleteQuestion = (id) => {
    const newQuestions = questions.filter(q => q.id !== id);
    onQuestionsChange(newQuestions);
  };

  return (
    <div>
      <h4 className="mb-3">Questions</h4>
      
      <Accordion defaultActiveKey="0" alwaysOpen>
        {questions.map((question, index) => (
          <Accordion.Item eventKey={String(question.id)} key={String(question.id)}>
            <Accordion.Header>Question {index + 1}</Accordion.Header>
            <Accordion.Body>
              <QuestionEditor
                question={question}
                onUpdate={updateQuestion}
                onDelete={() => deleteQuestion(question.id)}
              />
            </Accordion.Body>
          </Accordion.Item>
        ))}
      </Accordion>

      <Button variant="primary" className="mt-3" onClick={addQuestion}>
        <Icon icon="mdi:plus-circle" className="me-1" /> Add Question
      </Button>
    </div>
  );
}