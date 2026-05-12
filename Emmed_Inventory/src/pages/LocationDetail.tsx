import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { loadConsignments } from '../utils/storage';
import BackButton from '../components/BackButton';
import Pagination from '../components/Pagination';
import '../bootstrap/css/bootstrap.min.css';
import { exportToExcel } from '../utils/exportExcel';

export default function LocationDetail() {
  const { locationName } = useParams<{ locationName: string }>();
  const [consignments, setConsignments] = useState<any[]>([]);
  const [filteredConsignments, setFilteredConsignments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const allConsignments = await loadConsignments();
      const decodedLocation = decodeURIComponent(locationName || '');
      
      // Filter consignments by location
      const locationConsignments = allConsignments.filter(
        c => c.location === decodedLocation
      );
      
      setConsignments(locationConsignments);
      setFilteredConsignments(locationConsignments);
      setIsLoading(false);
    };
    
    fetchData();
  }, [locationName]);

  // Apply search filter
  useEffect(() => {
    if (!searchTerm) {
      setFilteredConsignments(consignments);
    } else {
      const filtered = consignments.filter(c => 
        c.consignment.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.item.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredConsignments(filtered);
    }
    setCurrentPage(1);
  }, [searchTerm, consignments]);

  // Get current items for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredConsignments.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredConsignments.length / itemsPerPage);

  const totalQuantity = consignments.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const uniqueItems = Array.from(new Set(consignments.map(c => c.item))).length;

  return (
    <div className="container-fluid">
      <BackButton />
      
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="mb-1">Location: {decodeURIComponent(locationName || '')}</h1>
          <div className="d-flex gap-3">
            <span className="badge bg-primary">
              {consignments.length} Consignments
            </span>
            <span className="badge bg-success">
              {uniqueItems} Unique Items
            </span>
            <span className="badge bg-info">
              {totalQuantity} Total Quantity
            </span>
          </div>
        </div>
        
        <div className="d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Search consignments or items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm((e.target as HTMLInputElement).value)}
          />
          <Link to="/" className="btn btn-outline-secondary">
            Back to Dashboard
          </Link>
            <button
            className="btn btn-success"
            onClick={() => {
                const filename = `${locationName}-consignments`;
                exportToExcel(consignments, filename);
            }}
            >
            Export to Excel
            </button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading location data...</p>
        </div>
      ) : (
        <>
          {consignments.length === 0 ? (
            <div className="alert alert-info text-center">
              <h4 className="alert-heading">No Consignments Found</h4>
              <p>This location doesn't have any consignments yet.</p>
              <Link to="/create-consignment" className="btn btn-primary mt-2">
                Create First Consignment
              </Link>
            </div>
          ) : (
            <div className="card">
              <div className="card-header bg-light d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Consignments</h5>
                <div>
                  <span className="badge bg-primary me-2">
                    Showing {currentItems.length} of {filteredConsignments.length}
                  </span>
                  <span className="badge bg-secondary">
                    Page {currentPage} of {totalPages}
                  </span>
                </div>
              </div>
              
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Consignment</th>
                        <th>Date</th>
                        <th>Item</th>
                        <th>Description</th>
                        <th className="text-end">Quantity</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map(item => (
                        <tr key={item.id}>
                          <td>
                            <Link to={`/consignment/${item.consignment}`}>
                              {item.consignment}
                            </Link>
                          </td>
                          <td>{new Date(item.date).toLocaleDateString()}</td>
                          <td>{item.item}</td>
                          <td>{item.description || '-'}</td>
                          <td className="text-end">{item.quantity}</td>
                          <td>
                            <Link 
                              to={`/consignment/${item.consignment}`} 
                              className="btn btn-sm btn-outline-primary me-1"
                            >
                              View
                            </Link>
                            <Link 
                              to={`/edit-consignment/${item.consignment}`} 
                              className="btn btn-sm btn-outline-secondary"
                            >
                              Edit
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="card-footer">
                    <Pagination 
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}