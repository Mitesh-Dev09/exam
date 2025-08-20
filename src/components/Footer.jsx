import { Container, Row, Col } from 'react-bootstrap';
import { Icon } from '@iconify/react';

export default function Footer() {
  return (
    <footer className="bg-dark text-white py-4 mt-5">
      <Container>
        <Row>
          {/* App Description Column */}
          <Col md={4} className="mb-4">
            <h4 className="mb-3">Paper Set App</h4>
            <p>
              A complete solution for creating and managing examination papers.
            </p>
          </Col>
          
          {/* Quick Links Column */}
          <Col md={4} className="mb-4">
            <h5 className="mb-3">Quick Links</h5>
            <ul>
              <li className="mb-2">
                <a href="/" className="text-white text-decoration-none">
                  <Icon icon="mdi:home" className="me-2" /> Home
                </a>
              </li>
              <li className="mb-2">
                <a href="/create-paper" className="text-white text-decoration-none">
                  <Icon icon="mdi:file-plus" className="me-2" /> Create Paper
                </a>
              </li>
              <li className="mb-2">
                <a href="/view-papers" className="text-white text-decoration-none">
                  <Icon icon="mdi:file-document" className="me-2" /> View Papers
                </a>
              </li>
            </ul>
          </Col>
          
          {/* Contact Column */}
          <Col md={4} className="mb-4">
            <h5 className="mb-3">Contact</h5>
            <ul>
              <li className="mb-2">
                <Icon icon="mdi:email" className="me-2" /> miteshmakwana560@gmail.com
              </li>
              <li className="mb-2">
                <Icon icon="mdi:phone" className="me-2" /> +91 7069700576
              </li>
              <li className="mb-2">
                <Icon icon="mdi:map-marker" className="me-2" /> Gujarat-India
              </li>
            </ul>
          </Col>
        </Row>
        
        {/* Copyright Row */}
        <Row>
          <Col className="text-center pt-3 border-top">
            <small>
              &copy; {new Date().getFullYear()} MK'S Tech. All rights reserved.
            </small>
          </Col>
        </Row>
      </Container>
    </footer>
  );
}