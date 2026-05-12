import { Link, useLocation } from 'react-router-dom';
import { Container, Navbar as BsNavbar, Nav } from 'react-bootstrap';
import BackButton from './BackButton';

export default function Navbar() {
  const location = useLocation();
  const isNotDashboard = location.pathname !== '/';
  
  return (
    <BsNavbar bg="dark" variant="dark" expand="lg">
      <Container>
        {isNotDashboard && (
          <div className="d-lg-none me-2">
            <BackButton />
          </div>
        )}
        
        <BsNavbar.Brand as={Link} to="/">Consignment Manager</BsNavbar.Brand>
        
        <BsNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BsNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Dashboard</Nav.Link>
            <Nav.Link as={Link} to="/create-consignment">New Consignment</Nav.Link>
            <Nav.Link as={Link} to="/locations">Locations</Nav.Link>
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
}