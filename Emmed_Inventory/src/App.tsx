import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import CreateConsignment from './pages/CreateConsignment';
import ConsignmentDetail from './pages/ConsignmentDetail';
import LocationDetail from './pages/LocationDetail';
import Locations from './pages/Locations';
import EditConsignment from './pages/EditConsignment';
import '../src/bootstrap/css/bootstrap.min.css';

function App() {
  return (
    <Router>
      <Navbar />
      <div className="container mt-4">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/create-consignment" element={<CreateConsignment />} />
          <Route path="/consignment/:consignmentName" element={<ConsignmentDetail />} />
          <Route path="/edit-consignment/:consignmentName" element={<EditConsignment />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/location/:locationName" element={<LocationDetail />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;