import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { initConsignmentData, loadConsignments, clearAllConsignments } from '../utils/storage';
import { exportToExcel } from '../utils/exportExcel';
import type { ConsignmentItem, ConsignmentSummary, LocationSummary } from '../types/consignment';
import '../bootstrap/css/bootstrap.min.css';
import Pagination from '../components/Pagination';

export default function Dashboard() {
  const [, setConsignments] = useState<any[]>([]);
  const [allConsignments, setAllConsignments] = useState<any[]>([]);
  const [, setLocations] = useState<LocationSummary[]>([]);
  const [consignmentSummaries, setConsignmentSummaries] = useState<ConsignmentSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  //Use to clear cache in the browers
  // useEffect(() => {
  //   localforage.clear().then(() => console.log('LocalForage cleared.'));
  // }, []);
  // Filter states
  const [activeFilters, setActiveFilters] = useState({
    locations: [] as string[],
    dateRange: { from: '', to: '' },
    minItems: '',
    minQuantity: '',
    searchTerm: '',
  });
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  
  // Get formatted date for filename 
  function getFormattedDate(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    return `${year}${month}${day}`;
  }

  useEffect(() => {
    const initialize = async () => {
      await initConsignmentData();
      const data = await loadConsignments();
      
      setConsignments(data);
      setAllConsignments(data);
      calculateSummaries(data);
      setIsLoading(false);
    };
    
    initialize();
  }, []);

  const calculateSummaries = (data: ConsignmentItem[]) => {
    const locationMap: Record<string, LocationSummary> = {};
    const consignmentMap: Record<string, ConsignmentSummary> = {};

    data.forEach(item => {
      // Location Summary
      if (!locationMap[item.location]) {
        locationMap[item.location] = {
          name: item.location,
          totalItems: 0,
          totalValue: 0
        };
      }
      locationMap[item.location].totalItems += 1;
      locationMap[item.location].totalValue += item.quantity;
      
      // Consignment Summary
      if (!consignmentMap[item.consignment]) {
        consignmentMap[item.consignment] = {
          name: item.consignment,
          location: item.location,
          date: item.date,
          totalItems: 0,
          totalQuantity: 0
        };
      }
      consignmentMap[item.consignment].totalItems += 1;
      consignmentMap[item.consignment].totalQuantity += item.quantity;
    });

    setLocations(Object.values(locationMap));
    setConsignmentSummaries(
      Object.values(consignmentMap)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    );
  };

  // Apply filters to consignment summaries
  const applyFilters = (summaries: ConsignmentSummary[]) => {
    return summaries.filter(summary => {
      // Location filter
      if (activeFilters.locations.length > 0 && 
          !activeFilters.locations.includes(summary.location)) {
        return false;
      }
      
      // Date range filter
      const summaryDate = new Date(summary.date);
      if (activeFilters.dateRange.from) {
        const fromDate = new Date(activeFilters.dateRange.from);
        if (summaryDate < fromDate) return false;
      }
      if (activeFilters.dateRange.to) {
        const toDate = new Date(activeFilters.dateRange.to);
        toDate.setHours(23, 59, 59);
        if (summaryDate > toDate) return false;
      }
      
      // Min items filter
      if (activeFilters.minItems && 
          summary.totalItems < parseInt(activeFilters.minItems)) {
        return false;
      }
      
      // Min quantity filter
      if (activeFilters.minQuantity && 
          summary.totalQuantity < parseInt(activeFilters.minQuantity)) {
        return false;
      }
      
      // Search term filter
      if (activeFilters.searchTerm && 
          !summary.name.toLowerCase().includes(activeFilters.searchTerm.toLowerCase()) &&
          !summary.location.toLowerCase().includes(activeFilters.searchTerm.toLowerCase())) {
        return false;
      }
      
      return true;
    });
  };

  // Apply filters to detailed consignment data (not just summary)
  const getFilteredConsignments = (): ConsignmentItem[] => {
    return allConsignments.filter(item => {
      const summaryDate = new Date(item.date);

      if (
        activeFilters.locations.length > 0 &&
        !activeFilters.locations.includes(item.location)
      ) return false;

      if (activeFilters.dateRange.from) {
        const fromDate = new Date(activeFilters.dateRange.from);
        if (summaryDate < fromDate) return false;
      }

      if (activeFilters.dateRange.to) {
        const toDate = new Date(activeFilters.dateRange.to);
        toDate.setHours(23, 59, 59);
        if (summaryDate > toDate) return false;
      }

      if (
        activeFilters.searchTerm &&
        !item.consignment.toLowerCase().includes(activeFilters.searchTerm.toLowerCase()) &&
        !item.location.toLowerCase().includes(activeFilters.searchTerm.toLowerCase())
      ) return false;

      // Don't apply minItems and minQuantity here — they are summary-based

      return true;
    });
  };

  // Handle filter changes
  const handleFilterChange = (filterName: string, value: any) => {
    setActiveFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
    setCurrentPage(1); // Reset to first page on filter change
  };

  // Reset all filters
  const resetFilters = () => {
    setActiveFilters({
      locations: [],
      dateRange: { from: '', to: '' },
      minItems: '',
      minQuantity: '',
      searchTerm: '',
    });
    setCurrentPage(1);
  };

  // Get filtered summaries
  const filteredSummaries = applyFilters(consignmentSummaries);
  
  // Get current items for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentSummaries = filteredSummaries.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredSummaries.length / itemsPerPage);

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Consignment Dashboard</h1>
        <div>
          <button
            className="btn btn-success me-2"
            onClick={() => {
              const dateString = getFormattedDate();
              const filename = `${dateString}_consignment`;
              // exportToExcel(allConsignments, filename)
              exportToExcel(getFilteredConsignments(), filename)
            }}
          >
            Export To Excel
          </button>
          <Link to="/create-consignment" className="btn btn-primary me-2">
            + New Consignment
          </Link>
          {/* Remove all consignment */}
          <button
            className="btn btn-danger me-2"
            onClick={async () => {
              const confirmed = window.confirm("Are you sure you want to remove all consignments?");
              if (confirmed) {
                const doubleCheck = window.prompt("Type DELETE ALL to confirm.");
                if (doubleCheck === "DELETE ALL") {
                  await clearAllConsignments();
                  const newData = await loadConsignments();
                  setConsignments(newData);
                  calculateSummaries(newData);
                  alert("All consignments removed.");
                } else {
                  alert("Action cancelled.");
                }
              }
            }}
          >
            Remove All Consignments
          </button>
          <Link to="/locations" className="btn btn-info">
            View Locations
          </Link>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      <div className="card mb-4">
        <div className="card-header bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0">Filters</h5>
          <button 
            className="btn btn-sm btn-outline-secondary"
            onClick={resetFilters}
          >
            Clear Filters
          </button>
        </div>
        <div className="card-body">
          <div className="row g-3">
            {/* Location Filter */}
            <div className="col-md-3">
              <label className="form-label">Locations</label>
              <select 
                className="form-select"
                multiple
                size={3}
                value={activeFilters.locations}
                onChange={(e) => {
                  const options = Array.from(e.target.selectedOptions, option => option.value);
                  handleFilterChange('locations', options);
                }}
              >
                {Array.from(new Set(allConsignments.map(item => item.location))).map(location => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
              <small className="text-muted">Hold CTRL to select multiple</small>
            </div>
            
            {/* Date Range Filter */}
            <div className="col-md-3">
              <div className="mb-3">
                <label className="form-label">From Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={activeFilters.dateRange.from}
                  onChange={(e) => handleFilterChange('dateRange', {
                    ...activeFilters.dateRange,
                    from: e.target.value
                  })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">To Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={activeFilters.dateRange.to}
                  onChange={(e) => handleFilterChange('dateRange', {
                    ...activeFilters.dateRange,
                    to: e.target.value
                  })}
                />
              </div>
            </div>
            
            {/* Numeric Filters */}
            <div className="col-md-2">
              <div className="mb-3">
                <label className="form-label">Min Items</label>
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  value={activeFilters.minItems}
                  onChange={(e) => handleFilterChange('minItems', e.target.value)}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Min Quantity</label>
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  value={activeFilters.minQuantity}
                  onChange={(e) => handleFilterChange('minQuantity', e.target.value)}
                />
              </div>
            </div>
            
            {/* Search */}
            <div className="col-md-4">
              <div className="mb-3">
                <label className="form-label">Search</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search consignments..."
                  value={activeFilters.searchTerm}
                  onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                />
              </div>
              
              {/* Results Summary */}
              <div className="alert alert-light mb-0">
                Showing <strong>{currentSummaries.length}</strong> of{' '}
                <strong>{filteredSummaries.length}</strong> consignments
                {filteredSummaries.length !== consignmentSummaries.length && (
                  <span> (filtered from {consignmentSummaries.length})</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading consignment data...</p>
        </div>
      ) : (
        <>
          {/* Consignments Table */}
          <div className="card mb-4">
            <div className="card-header bg-dark text-white">
              <h5 className="mb-0">
                Consignments
                <span className="badge bg-info ms-2">
                  Page {currentPage} of {totalPages}
                </span>
              </h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-striped mb-0">
                  <thead>
                    <tr>
                      <th>Consignment</th>
                      <th>Date</th>
                      <th>Location</th>
                      <th className="text-end">Items</th>
                      <th className="text-end">Total Qty</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentSummaries.map(summary => (
                      <tr key={summary.name}>
                        <td>
                          <Link to={`/consignment/${summary.name}`} className="fw-bold">
                            {summary.name}
                          </Link>
                        </td>
                        <td>{new Date(summary.date).toLocaleDateString()}</td>
                        <td>{summary.location}</td>
                        <td className="text-end">{summary.totalItems}</td>
                        <td className="text-end">{summary.totalQuantity}</td>
                        <td>
                          <Link 
                            to={`/consignment/${summary.name}`} 
                            className="btn btn-sm btn-outline-primary me-1"
                          >
                            View
                          </Link>
                          <Link 
                            to={`/edit-consignment/${summary.name}`} 
                            className="btn btn-sm btn-outline-secondary"
                          >
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                    {currentSummaries.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-4">
                          <div className="text-muted">
                            No consignments found. Try adjusting your filters.
                          </div>
                          <button 
                            className="btn btn-sm btn-outline-primary mt-2"
                            onClick={resetFilters}
                          >
                            Clear All Filters
                          </button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="card-footer bg-white">
                  <Pagination 
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}