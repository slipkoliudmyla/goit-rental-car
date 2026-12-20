export interface CarLocation {
  country: string;
  city: string;
  address: string;
}

export interface Car {
  id: string;
  brand: string;
  model: string;
  year: number;
  type: string;
  img: string;
  description: string;
  fuelConsumption: number | string;
  engine: string;
  rentalPrice: string;
  rentalCompany: string;
  location: CarLocation;
  rentalConditions: string[];
  mileage: number;
  stockNumber?: number;
  features: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CarPage {
  cars: Car[];
  totalCars: number;
  page: number;
  totalPages: number;
  perPage?: number;
}

export interface FilterOptions {
  brands: string[];
  price: { min: number; max: number };
}

export interface Filters {
  brand?: string;
  price?: number;
  minMileage?: number;
  maxMileage?: number;
}

export interface FilterDraft {
  brand: string;
  price: string;
  minMileage: string;
  maxMileage: string;
}

export interface BookingRequest {
  name: string;
  email: string;
  comment?: string;
}

export interface BookingResponse {
  message: string;
}
