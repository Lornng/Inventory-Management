export interface ConsignmentItem {
  id: string;
  date: Date;
  consignment: string;
  location: string;
  item: string;
  description: string;
  quantity: number;
}

export interface LocationSummary {
  name: string;
  totalItems: number;
  totalValue: number;
}

export interface ConsignmentSummary {
  name: string;
  location: string;
  date: Date;
  totalItems: number;
  totalQuantity: number;
}