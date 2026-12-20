import type { BookingResponse, Car, CarPage, FilterOptions } from '@/types/car';

type RecordValue = Record<string, unknown>;
const record = (value: unknown): value is RecordValue =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const string = (value: unknown): value is string => typeof value === 'string';
const number = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const integer = (value: unknown): value is number =>
  number(value) && Number.isSafeInteger(value) && value >= 0;
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(string);

export function isCar(value: unknown): value is Car {
  return (
    record(value) &&
    [
      'id',
      'brand',
      'model',
      'type',
      'img',
      'description',
      'engine',
      'rentalPrice',
      'rentalCompany',
    ].every((key) => string(value[key])) &&
    integer(value.year) &&
    integer(value.mileage) &&
    (number(value.fuelConsumption) || string(value.fuelConsumption)) &&
    strings(value.rentalConditions) &&
    strings(value.features) &&
    record(value.location) &&
    ['city', 'country', 'address'].every((key) => string((value.location as RecordValue)[key])) &&
    (value.stockNumber === undefined || integer(value.stockNumber)) &&
    (value.createdAt === undefined || string(value.createdAt)) &&
    (value.updatedAt === undefined || string(value.updatedAt))
  );
}

export function isCarPage(value: unknown): value is CarPage {
  return (
    record(value) &&
    Array.isArray(value.cars) &&
    value.cars.every(isCar) &&
    integer(value.totalCars) &&
    integer(value.totalPages) &&
    integer(value.page) &&
    value.page >= 1 &&
    (value.perPage === undefined || (integer(value.perPage) && value.perPage >= 1))
  );
}

export function isFilterOptions(value: unknown): value is FilterOptions {
  return (
    record(value) &&
    strings(value.brands) &&
    record(value.price) &&
    number(value.price.min) &&
    number(value.price.max) &&
    value.price.min > 0 &&
    value.price.max >= value.price.min &&
    value.price.max - value.price.min <= 10000
  );
}

export function isBookingResponse(value: unknown): value is BookingResponse {
  return record(value) && string(value.message);
}
