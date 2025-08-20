import React from 'react';
import Header from '../components/Header';
import { Container, Card, Button, Row, Col } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: "Create New Paper",
      description: "Create a new examination paper with multiple question types including MCQs, short answers, and essays.",
      icon: "mdi:file-plus",
      variant: "primary",
      action: () => navigate('/create-paper')
    },
    {
      title: "View Saved Papers",
      description: "Manage all your previously created papers. Edit, duplicate, or delete existing papers.",
      icon: "mdi:file-document",
      variant: "secondary",
      action: () => navigate('/view-papers')
    },
    {
      title: "Download PDF",
      description: "Generate professionally formatted PDFs of your papers with customizable layouts.",
      icon: "mdi:file-pdf-box",
      variant: "success",
      action: () => navigate('/view-papers')
    }
  ];

  return (
    <>
      <Header />
      <main className="home-page">
        <Container>
          <div className="hero-section text-center mb-5">
            <h1 className="display-4 fw-bold mb-3">Welcome to Paper Set Application</h1>
            <p className="lead text-muted">
              Streamline your exam paper creation process with our comprehensive solution
            </p>
          </div>

          <Row className="g-4 justify-content-center">
            {features.map((feature, index) => (
              <Col key={index} lg={4} md={6}>
                <FeatureCard 
                  title={feature.title}
                  description={feature.description}
                  icon={feature.icon}
                  variant={feature.variant}
                  action={feature.action}
                />
              </Col>
            ))}
          </Row>
        </Container>
      </main>
    </>
  );
};

const FeatureCard = ({ title, description, icon, variant, action }) => (
  <Card className="h-100 feature-card shadow-sm border-0">
    <Card.Body className="d-flex flex-column p-4">
      <div className="icon-wrapper mb-4">
        <Icon icon={icon} width="48" height="48" className={`text-${variant}`} />
      </div>
      <Card.Title as="h3" className="mb-3 fs-5 fw-bold">{title}</Card.Title>
      <Card.Text className="flex-grow-1 text-muted">
        {description}
      </Card.Text>
      <Button 
        variant={variant} 
        onClick={action}
        className="mt-3 align-self-start"
      >
        {title.startsWith('Create') ? 'Create Paper' : title.startsWith('View') ? 'View Papers' : 'Go to Download'}
      </Button>
    </Card.Body>
  </Card>
);

export default Home;