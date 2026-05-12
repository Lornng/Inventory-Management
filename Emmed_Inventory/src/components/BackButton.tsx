import { useNavigate, useLocation } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';

export default function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Define smart back paths based on current location
  const getBackPath = () => {
    if (location.pathname.includes('/consignment/')) {
      return '/';
    }
    if (location.pathname.includes('/create-consignment')) {
      return '/';
    }
    return -1; // Default: go back in history
  };
  
  const handleBackClick = () => {
    const path = getBackPath(); // Get the path, which is string | number

    // Use a type guard to explicitly tell TypeScript which overload of navigate to use
    if (typeof path === 'string') {
      navigate(path); // If it's a string, use the path navigation overload
    } else {
      navigate(path); // If it's a number, use the history delta navigation overload
    }
  };

  return (
    <button 
      className="btn btn-outline-secondary mb-3"
      onClick={handleBackClick}
    >
      <FaArrowLeft className="me-1" /> Back
    </button>
  );
}