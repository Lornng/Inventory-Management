import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { loadConsignments, saveConsignments } from '../utils/storage';
import BackButton from '../components/BackButton';
import { exportToExcel } from '../utils/exportExcel';
import '../bootstrap/css/bootstrap.min.css';

export default function ConsignmentDetail() {
  const { consignmentName } = useParams<{ consignmentName: string }>();
  const [consignmentItems, setConsignmentItems] = useState<any[]>([]);
  const [consignmentData, setConsignmentData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const allItems = await loadConsignments();
      const items = allItems.filter(item => 
        decodeURIComponent(consignmentName || '') === item.consignment
      );
      
      if (items.length > 0) {
        setConsignmentData({
          name: items[0].consignment,
          location: items[0].location,
          date: items[0].date
        });
        setConsignmentItems(items);
      }
      
      setIsLoading(false);
    };
    
    fetchData();
  }, [consignmentName]);

  const handleDeleteConsignment = async () => {
    if (window.confirm('Are you sure you want to delete this entire consignment?')) {
      const allItems = await loadConsignments();
      const updated = allItems.filter(item => item.consignment !== consignmentData.name);
      await saveConsignments(updated);
      navigate('/');
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!consignmentData) {
    return (
      <div className="alert alert-danger text-center my-5">
        <h4 className="alert-heading">Consignment Not Found</h4>
        <p>The requested consignment could not be found.</p>
        <Link to="/" className="btn btn-primary">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const totalQuantity = consignmentItems.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  return (
    <div className="container">
      <BackButton />
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="mb-1">{consignmentData.name}</h1>
          <div className="d-flex">
            <span className="badge bg-secondary me-2">
              {consignmentData.location}
            </span>
            <span className="text-muted">
              {new Date(consignmentData.date).toLocaleDateString()}
            </span>
          </div>
        </div>
        <div>
          <Link 
            to={`/edit-consignment/${consignmentName}`} 
            className="btn btn-primary me-2"
          >
            Edit Consignment
          </Link>
          <button 
            className="btn btn-outline-danger"
            onClick={handleDeleteConsignment}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-light">
            <div className="card-body text-center py-3">
              <p className="card-text mb-1">Total Items</p>
              <h3 className="mb-0">{consignmentItems.length}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-light">
            <div className="card-body text-center py-3">
              <p className="card-text mb-1">Total Quantity</p>
              <h3 className="mb-0">{totalQuantity}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header bg-secondary text-white d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Items in Consignment</h5>
          <button
            className="btn btn-sm btn-outline-light"
            onClick={() => exportToExcel(consignmentItems, `${consignmentData.name}.csv`)} 
            onClickCapture={() =>alert('Export to CSV Successfully')}
          >
            Export to CSV
          </button>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-striped mb-0">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Description</th>
                  <th>Quantity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {consignmentItems.map(item => (
                  <tr key={item.id}>
                    <td>{item.item}</td>
                    <td>{item.description}</td>
                    <td>{item.quantity}</td>
                    <td>
                      <button 
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => {
                          // Delete item functionality
                          if (window.confirm('Delete this item from consignment?')) {
                            // Implementation would go here
                          }
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}