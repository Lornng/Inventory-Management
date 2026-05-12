import { Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { type InventoryItem } from '../types/inventroy';
import { FaEdit, FaTrash } from 'react-icons/fa';

export default function InventoryTable({ 
  items, 
  onDelete 
}: { 
  items: InventoryItem[]; 
  onDelete: (id: string) => void 
}) {
  return (
    <div className="table-responsive">
      <table className="table table-striped table-hover">
        <thead className="table-dark">
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Last Updated</th>
            <th className="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr 
              key={item.id}
              className={item.quantity <= 5 ? 'table-warning' : ''}
            >
              <td>
                <div className="d-flex align-items-center">
                  {item.quantity <= 5 && (
                    <span className="badge bg-danger me-2">Low</span>
                  )}
                  {item.name}
                </div>
              </td>
              <td>{item.category || '-'}</td>
              <td>${item.price.toFixed(2)}</td>
              <td>
                <span className={item.quantity <= 5 ? 'fw-bold text-danger' : ''}>
                  {item.quantity}
                </span>
              </td>
              <td>{new Date(item.lastUpdated).toLocaleString()}</td>
              <td className="text-end">
                <Link 
                  to={`/edit/${item.id}`} 
                  className="btn btn-sm btn-outline-primary me-2"
                >
                  <FaEdit />
                </Link>
                <Button 
                  variant="outline-danger" 
                  size="sm" 
                  onClick={() => onDelete(item.id)}
                >
                  <FaTrash />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}