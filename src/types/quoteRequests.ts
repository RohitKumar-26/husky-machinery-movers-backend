export interface QuoteRequestData {
  fullName: string;
  email: string;
  phone: string;
  companyName?: string;
  equipmentType: 'CNC Machines' | 'Stamping Presses' | 'Production Line' | 'Heavy Machinery' | 'Complete Plant Move' | 'Other';
  pickupAddress: string;
  deliveryAddress: string;
  machineryWeight?: number;
  machineryDimensions?: {
    length: number;
    width: number;
    height: number;
  };
  preferredDate?: Date;
  additionalNotes?: string;
  urgency: 'low' | 'medium' | 'high';
}

export interface QuoteRequest extends QuoteRequestData {
  id: string;
  status: 'pending' | 'reviewed' | 'quoted' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateQuoteRequestRequest {
  fullName: string;
  email: string;
  phone: string;
  companyName?: string;
  equipmentType: 'CNC Machines' | 'Stamping Presses' | 'Production Line' | 'Heavy Machinery' | 'Complete Plant Move' | 'Other';
  pickupAddress: string;
  deliveryAddress: string;
  machineryWeight?: number;
  machineryDimensions?: {
    length: number;
    width: number;
    height: number;
  };
  preferredDate?: string;
  additionalNotes?: string;
  urgency: 'low' | 'medium' | 'high';
}

export interface CreateQuoteRequestResponse {
  id: string;
  status: string;
  message: string;
}