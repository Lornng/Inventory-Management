import type { ConsignmentItem } from '../types/consignment';

const DATA_FILE = 'data/consignments.csv';

export async function loadInitialData(): Promise<ConsignmentItem[]> {
  try {
    const response = await fetch(DATA_FILE);
    console.log('Fetching:', DATA_FILE);
    
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    
    const csvData = await response.text();
    console.log('Raw CSV data:', csvData.slice(0, 200)); // Just a preview
    
    const parsed = parseCSV(csvData);
    console.log('Parsed records:', parsed);

    return parsed;
  } catch (error) {
    console.error('CSV loading failed:', error);
    return [];
  }
}


function parseCSV(csvData: string): ConsignmentItem[] {
  const lines = csvData.trim().split('\n');
  console.log('[Parser] CSV line count:', lines.length);
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  console.log('[Parser] CSV headers:', headers);
  return lines.slice(1).map((line, index) => {
    const values = line.split(',').map(v => v.trim());

    // Pad missing fields (e.g., empty description)
    while (values.length < headers.length) {
      values.push('');
    }

    const item: Partial<ConsignmentItem> = {};

    headers.forEach((header, i) => {
      const value = values[i];

      switch(header) {
        case 'date':
          const [month, day, year] = value.split('/').map(Number);
          item.date = new Date(year, month - 1, day);
          break;
        case 'consignment':
          item.consignment = value || 'UNKNOWN';
          break;
        case 'location':
          item.location = value || 'Unknown Location';
          break;
        case 'item':
          item.item = value || 'Unknown Item';
          break;
        case 'description':
          item.description = value;
          break;
        case 'quantity':
          item.quantity = parseInt(value) || 0;
          break;
      }
    });

    return {
      id: `${item.date?.getTime()}-${index}`,
      date: item.date || new Date(),
      consignment: item.consignment || 'UNKNOWN',
      location: item.location || 'Unknown Location',
      item: item.item || 'Unknown Item',
      description: item.description || '',
      quantity: item.quantity || 0
    } as ConsignmentItem;
  }).filter(item => item.item !== 'Unknown Item');
}



export function generateConsignmentName(location: string): string {
  const prefix = location.split(' ')
    .filter(word => word.length > 0)
    .map(word => word[0].toUpperCase())
    .join('');
  
  const now = new Date();
  const datePart = `${now.getFullYear().toString().slice(-2)}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`;
  
  return `${prefix}-${datePart}`;
}