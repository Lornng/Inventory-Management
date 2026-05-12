import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { saveConsignments, loadConsignments, getLocations, saveLocations } from '../utils/storage';
import { generateConsignmentName } from '../utils/dataLoader';
import BackButton from '../components/BackButton';
import '../bootstrap/css/bootstrap.min.css';

export default function CreateConsignment() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    consignmentName: '',
    location: '',
    newLocation: '',
    date: new Date().toISOString().split('T')[0],
    selectedItem: '',
    newItem: '',
    description: '',
    quantity: 1
  });

  const [items, setItems] = useState<any[]>([]);
  const [savedLocations, setSavedLocations] = useState<string[]>([]);
  //saved items
  const [savedItems, setSavedItems] = useState<string[]>([]);
  const [isNameEdited, setIsNameEdited] = useState(false);// Track if name was manually edited

  useEffect(() => {
    const fetchData = async () => {
      const locs = await getLocations();
      const consignments = await loadConsignments();
      const uniqueItems = Array.from(new Set(consignments.map(c => c.item)));
      setSavedLocations(locs);
      setSavedItems(uniqueItems);
    };
    fetchData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    setFormData(prev => {
    const updated = { ...prev, [name]: value };

    // Auto-generate consignment name from selected existing location
    if (name === 'location' && value !== 'new' && !isNameEdited) {
      updated.newLocation = '';
      updated.consignmentName = generateConsignmentName(value);
    }

    // Auto-generate consignment name from new location
    if (name === 'newLocation' && !isNameEdited) {
      updated.consignmentName = generateConsignmentName(value);
    }

    // Reset newItem if existing item selected
    if (name === 'selectedItem' && value !== 'new') {
      updated.newItem = '';
    }

    return updated;
  });

    // Track if user manually edits consignment name
    if (name === 'consignmentName') {
      setIsNameEdited(true);
    }
  };

  // const editSavedLocation = (oldValue: string, newValue: string) => {
  //   setSavedLocations(prev => prev.map(loc => (loc === oldValue ? newValue : loc)));
  // };

  // const removeSavedLocation = (value: string) => {
  //   setSavedLocations(prev => prev.filter(loc => loc !== value));
  // };

  // const editSavedItem = (oldValue: string, newValue: string) => {
  //   setSavedItems(prev => prev.map(item => (item === oldValue ? newValue : item)));
  // };

  // const removeSavedItem = (value: string) => {
  //   setSavedItems(prev => prev.filter(item => item !== value));
  // };

  const addItem = () => {
    const itemName = formData.selectedItem === 'new' ? formData.newItem : formData.selectedItem;
    if (!itemName || !formData.quantity) return;

    const newItem = {
      id: uuidv4(),
      item: itemName,
      description: formData.description,
      quantity: parseInt(formData.quantity as any, 10)
    };

    setItems([...items, newItem]);

    setFormData(prev => ({
      ...prev,
      selectedItem: '',
      newItem: '',
      description: '',
      quantity: 1
    }));
  };

  // const removeItem = (id: string) => {
  //   setItems(items.filter(item => item.id !== id));
  // };

  const saveConsignment = async () => {
    const location = formData.location === 'new' ? formData.newLocation : formData.location;
    if (!formData.consignmentName || !location || items.length === 0) {
      alert('Please complete all required fields and add at least one item');
      return;
    }

    const existingConsignments = await loadConsignments();
    const newConsignments = items.map(item => ({
      id: uuidv4(),
      date: new Date(formData.date),
      consignment: formData.consignmentName,
      location,
      item: item.item,
      description: item.description,
      quantity: item.quantity
    }));

    const updatedConsignments = [...existingConsignments, ...newConsignments];
    await saveConsignments(updatedConsignments);

    // Save new location if needed
    if (formData.location === 'new' && formData.newLocation && !savedLocations.includes(formData.newLocation)) {
      const newLocList = [...savedLocations, formData.newLocation];
      await saveLocations(newLocList);
    }

    navigate('/');
  };

  return (
    <div className="container">
      <BackButton />
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Create New Consignment</h1>
        <button className="btn btn-primary" onClick={saveConsignment} disabled={items.length === 0}>
          Save Consignment
        </button>
      </div>

      <div className="card mb-4">
        <div className="card-body">
          <div className="row">
            <div className="col-md-4 mb-3">
              <label className="form-label">Consignment Name</label>
              <input type="text" className="form-control" name="consignmentName" value={formData.consignmentName} onChange={handleChange} required placeholder='Enter Custom Name'/>
              <small className="text-muted">
                {!isNameEdited ? "Will auto-generate when location is selected" : "Custom name"}
              </small>
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">Location</label>
              <select className="form-select" name="location" value={formData.location} onChange={handleChange} required>
                <option value="">Select Location</option>
                {savedLocations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
                <option value="new">+ Add New Location</option>
              </select>
              {formData.location === 'new' && (
                <input type="text" className="form-control mt-2" name="newLocation" placeholder="New Location" value={formData.newLocation} onChange={handleChange} />
              )}
              {/* removed save location */}
              {/* <ul className="list-unstyled mt-2">
                {savedLocations.map(loc => (
                  <li key={loc} className="d-flex align-items-center">
                    <input type="text" className="form-control me-2" value={loc} onChange={(e) => editSavedLocation(loc, e.target.value)} />
                    <button className="btn btn-sm btn-outline-danger" onClick={() => removeSavedLocation(loc)}>Remove</button>
                  </li>
                ))}
              </ul> */}
            </div>

            <div className="col-md-4 mb-3">
              <label className="form-label">Date</label>
              <input type="date" className="form-control" name="date" value={formData.date} onChange={handleChange} />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header bg-secondary text-white">
          <h5 className="mb-0">Items</h5>
        </div>
        <div className="card-body">
          <div className="row mb-4">
            {/* select item drop down list */}
            <div className="col-md-4 mb-2">
              <select className="form-select" name="selectedItem" value={formData.selectedItem} onChange={handleChange}>
                <option value="">Select Item</option>
                {savedItems.map(item => <option key={item} value={item}>{item}</option>)}
                <option value="new">+ Add New Item</option>
              </select>
              {formData.selectedItem === 'new' && (
                <input type="text" className="form-control mt-2" name="newItem" placeholder="New Item Name" value={formData.newItem} onChange={handleChange} />
              )}
              {/* remove saved item */}
              {/* <ul className="list-unstyled mt-2">
                {savedItems.map(item => (
                  <li key={item} className="d-flex align-items-center">
                    <input type="text" className="form-control me-2" value={item} onChange={(e) => editSavedItem(item, e.target.value)} />
                    <button className="btn btn-sm btn-outline-danger" onClick={() => removeSavedItem(item)}>Remove</button>
                  </li>
                ))}
              </ul> */}
            </div>

            <div className="col-md-4 mb-2">
              <input type="text" className="form-control" placeholder="Description" name="description" value={formData.description} onChange={handleChange} />
            </div>

            <div className="col-md-2 mb-2">
              <input type="number" className="form-control" placeholder="Qty" name="quantity" min="1" value={formData.quantity} onChange={handleChange} />
            </div>

            <div className="col-md-2 mb-2">
              <button className="btn btn-success w-100" onClick={addItem} disabled={!formData.selectedItem && !formData.newItem}>
                Add
              </button>
            </div>
          </div>

          {items.length > 0 ? (
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Description</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td>{item.item}</td>
                    <td>{item.description}</td>
                    <td>{item.quantity}</td>
                    {/* <td>
                      <button className="btn btn-sm btn-danger" onClick={() => removeItem(item.id)}>
                        Remove
                      </button>
                    </td> */}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="alert alert-info">No items added yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
