import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { loadConsignments } from '../utils/storage';
import type { LocationSummary } from '../types/consignment';
import BackButton from '../components/BackButton';
import '../bootstrap/css/bootstrap.min.css';

export default function Locations() {
  const [locations, setLocations] = useState<LocationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await loadConsignments();
      calculateLocationSummaries(data);
      setIsLoading(false);
    };
    
    fetchData();
  }, []);

  const calculateLocationSummaries = (data: any[]) => {
    const locationMap: Record<string, LocationSummary> = {};

    data.forEach(item => {
      if (!locationMap[item.location]) {
        locationMap[item.location] = {
          name: item.location,
          totalItems: 0,
          totalValue: 0
        };
      }
      locationMap[item.location].totalItems += 1;
      locationMap[item.location].totalValue += item.quantity;
    });

    setLocations(
      Object.values(locationMap)
        .sort((a, b) => b.totalValue - a.totalValue)
    );
  };

  return (
    <div className="container-fluid">
      <BackButton />
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Location Summary</h1>
        <Link to="/" className="btn btn-outline-primary">
          Back to Dashboard
        </Link>
      </div>

      {isLoading ? (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading location data...</p>
        </div>
      ) : (
        <div className="row">
          {locations.map(location => (
            <div key={location.name} className="col-md-4 mb-4">
              <div className="card h-100 shadow-sm">
                <div className="card-header bg-primary text-white">
                  <h5 className="mb-0">{location.name}</h5>
                </div>
                <div className="card-body">
                  <div className="d-flex justify-content-between mb-3">
                    <div className="text-center">
                      <div className="text-muted small">Total Items</div>
                      <div className="h3">{location.totalItems}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-muted small">Total Quantity</div>
                      <div className="h3">{location.totalValue}</div>
                    </div>
                  </div>
                  
                  <div className="progress mb-3" style={{ height: '10px' }}>
                    <div 
                      className="progress-bar bg-success" 
                      role="progressbar" 
                      style={{ width: `${Math.min(100, location.totalItems * 10)}%` }}
                    ></div>
                  </div>
                </div>
                <div className="card-footer bg-transparent">
                  <Link 
                    to={`/location/${encodeURIComponent(location.name)}`} 
                    className="btn btn-outline-primary w-100"
                  >
                    View Consignments
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}