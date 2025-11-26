export type StatusCode = {
  id: number;
  code: string;
  label: string;
  description?: string | null;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  order: number;
  isDefault: boolean;
};

export type RadioCode = {
  id: number;
  code: string;
  label: string;
  description?: string | null;
  color: string;
  textColor: string;
  category: string;
  order: number;
  createdAt: string;
};

export type Unit = {
  id: number;
  callsign: string;
  radioName: string;
  statusId: number;
  status: StatusCode;
  remarks?: string | null;
  priority: number;
  dnPrimary?: string | null;
  primaryName?: string | null;
  primaryRank?: string | null;
  dnCaller?: string | null;
  callerName?: string | null;
  callerRank?: string | null;
  dnPassenger?: string | null;
  passengerName?: string | null;
  passengerRank?: string | null;
  dnInterior?: string | null;
  interiorName?: string | null;
  interiorRank?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};
export type UnitPayload = {
  callsign: string;
  radioName: string;
  statusId: number;
  remarks?: string | null;
  priority?: number;
  dnPrimary?: string | null;
  primaryName?: string | null;
  primaryRank?: string | null;
  dnCaller?: string | null;
  callerName?: string | null;
  callerRank?: string | null;
  dnPassenger?: string | null;
  passengerName?: string | null;
  passengerRank?: string | null;
  dnInterior?: string | null;
  interiorName?: string | null;
  interiorRank?: string | null;
  isActive?: boolean;
};

export type CreateUnitPayload = UnitPayload;

export type UpdateUnitPayload = Partial<UnitPayload>;
