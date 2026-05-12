import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { loadConsignments, saveConsignments, getLocations, saveLocations } from '../utils/storage';
import BackButton from '../components/BackButton';
import '../bootstrap/css/bootstrap.min.css';

export default function EditConsignment() {
  const { consignmentName } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    consignment: '',
    location: '',
    newLocation: '',
    date: '',
    items: [] as any[]
  });

  const [newItemData, setNewItemData] = useState({ 
    item: '', 
    description: '', 
    quantity: 1,
    isNewItem: false  // Track if user wants to add new item
  });

  const [savedLocations, setSavedLocations] = useState<string[]>([]);
  const [savedItems, setSavedItems] = useState<string[]>([]);
  const [allConsignments, setAllConsignments] = useState<any[]>([]);
  const [originalConsignmentName, setOriginalConsignmentName] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const all = await loadConsignments();
      const matching = all.filter(c => c.consignment === consignmentName);

      if (matching.length > 0) {
        const { consignment, location, date } = matching[0];
        setOriginalConsignmentName(consignment);
        setFormData({
          consignment,
          location,
          newLocation: '',
          date: new Date(date).toISOString().split('T')[0],
          items: matching.map(c => ({ ...c }))
        });
      }

      setAllConsignments(all);

      const locations = await getLocations();
      const uniqueItems = Array.from(new Set(all.map(c => c.item)));

      setSavedLocations(locations);
      setSavedItems(uniqueItems);
    };

    fetchData();
  }, [consignmentName]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (index: number, key: string, value: string | number) => {
    const updatedItems = [...formData.items];
    updatedItems[index] = {
      ...updatedItems[index],
      [key]: value
    };

    setFormData(prev => ({ ...prev, items: updatedItems }));
  };

  const handleNewItemChange = (e: any) => {
    const { name, value } = e.target;
    setNewItemData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) : value
    }));
  };

  // Handle item selection from dropdown
  const handleItemSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === '__new__') {
      setNewItemData(prev => ({ ...prev, item: '', isNewItem: true }));
    } else {
      setNewItemData(prev => ({ ...prev, item: value, isNewItem: false }));
    }
  };

  const handleAddItem = () => {
    if (!newItemData.item || !newItemData.quantity) return;

    const newItem = {
      id: crypto.randomUUID(),
      item: newItemData.item,
      description: newItemData.description,
      quantity: newItemData.quantity
    };

    setFormData(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));

    // Add to saved items if it's new
    if (!savedItems.includes(newItem.item)) {
      const updated = [...savedItems, newItem.item];
      setSavedItems(updated);
    }

    // Reset form for new items
    setNewItemData({ 
      item: '', 
      description: '', 
      quantity: 1,
      isNewItem: false 
    });
  };

  const handleRemoveItem = (index: number) => {
    const updated = [...formData.items];
    updated.splice(index, 1);
    setFormData(prev => ({ ...prev, items: updated }));
  };

  const handleSave = async () => {
    const location = formData.location === 'new' ? formData.newLocation : formData.location;
    if (!location || !formData.date || formData.items.length === 0) return;

    // Create a map of existing items for quick lookup
    const existingItemsMap = new Map();
    allConsignments
      .filter(c => c.consignment === originalConsignmentName)
      .forEach(item => existingItemsMap.set(item.id, item));

    // Prepare updated items
    const updatedItems = formData.items.map(item => {
      // If it's an existing item, preserve the original ID
      if (existingItemsMap.has(item.id)) {
        return {
          ...existingItemsMap.get(item.id),
          ...item,
          consignment: formData.consignment,
          location,
          date: new Date(formData.date)
        };
      }
      
      // For new items added during editing
      return {
        ...item,
        id: item.id || crypto.randomUUID(),
        consignment: formData.consignment,
        location,
        date: new Date(formData.date)
      };
    });

    // Filter out original items from this consignment
    const otherConsignments = allConsignments.filter(
      c => c.consignment !== originalConsignmentName
    );

    // Save updated consignments
    await saveConsignments([...otherConsignments, ...updatedItems]);

    // Save new location if needed
    if (formData.location === 'new' && formData.newLocation && !savedLocations.includes(formData.newLocation)) {
      const newLocList = [...savedLocations, formData.newLocation];
      setSavedLocations(newLocList);
      await saveLocations(newLocList);
    }

    navigate(`/consignment/${encodeURIComponent(formData.consignment)}`);
  };

  const handleDelete = async () => {
    const filtered = allConsignments.filter(c => c.consignment !== formData.consignment);
    await saveConsignments(filtered);
    navigate('/');
  };

  return (
    <div className="container">
      <BackButton />
      <h1>Edit Consignment: {consignmentName}</h1>

      {/* Consignment Name */}
      <div className="mb-3">
        <label>Consignment Name</label>
        <input
          className="form-control"
          value={formData.consignment}
          onChange={(e) => handleChange({ target: { name: 'consignment', value: e.target.value } })}
        />
      </div>

      {/* Location */}
      <div className="mb-3">
        <label>Location</label>
        <select className="form-select" name="location" value={formData.location} onChange={handleChange}>
          <option value="">Select Location</option>
          {savedLocations.map(loc => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
          <option value="new">+ Add New Location</option>
        </select>
        {formData.location === 'new' && (
          <input
            className="form-control mt-2"
            name="newLocation"
            placeholder="Enter new location"
            value={formData.newLocation}
            onChange={handleChange}
          />
        )}
      </div>

      {/* Date */}
      <div className="mb-3">
        <label>Date</label>
        <input type="date" className="form-control" name="date" value={formData.date} onChange={handleChange} />
      </div>

      {/* Items */}
      <div className="card">
        <div className="card-header">Items</div>
        <div className="card-body">
          <table className="table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Description</th>
                <th>Qty</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {formData.items.map((item, idx) => (
                <tr key={item.id}>
                  <td>
                    <select
                      className="form-select"
                      value={item.item}
                      onChange={(e) => handleItemChange(idx, 'item', e.target.value)}
                    >
                      {savedItems.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                      <option value="new">+ Add New</option>
                    </select>
                    {item.item === 'new' && (
                      <input
                        className="form-control mt-1"
                        placeholder="Enter new item name"
                        onChange={(e) => handleItemChange(idx, 'item', e.target.value)}
                      />
                    )}
                  </td>
                  <td>
                    <input
                      className="form-control"
                      value={item.description}
                      onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-control"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', parseInt((e.target as HTMLInputElement).value))}
                    />
                  </td>
                  <td>
                    <button className="btn btn-sm btn-danger" onClick={() => handleRemoveItem(idx)}>Remove</button>
                  </td>
                </tr>
              ))}
              <tr>
                <td>
                  <div className="d-flex flex-column">
                    <select
                      className="form-select mb-1"
                      value={newItemData.isNewItem ? '__new__' : newItemData.item}
                      onChange={handleItemSelect}
                    >
                      <option value="">Select existing/new item</option>
                      {savedItems.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                      <option value="__new__">+ Add New Item</option>
                    </select>
                    
                    {newItemData.isNewItem && (
                      <input
                        className="form-control"
                        name="item"
                        placeholder="Type new item name"
                        value={newItemData.item}
                        onChange={handleNewItemChange}
                      />
                    )}
                  </div>
                </td>
                <td>
                  <input
                    className="form-control"
                    name="description"
                    placeholder="Description"
                    value={newItemData.description}
                    onChange={handleNewItemChange}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    className="form-control"
                    name="quantity"
                    value={newItemData.quantity}
                    onChange={handleNewItemChange}
                  />
                </td>
                <td>
                  <button className="btn btn-success" onClick={handleAddItem}>Add</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="d-flex gap-2 mt-3">
        <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
        <button className="btn btn-outline-danger" onClick={handleDelete}>Remove Consignment</button>
      </div>
    </div>
  );
}