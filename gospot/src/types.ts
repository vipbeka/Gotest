export type Role = 'customer' | 'employee';

export type OrderStatus =
  | 'requested'
  | 'assigned'
  | 'en_route_pickup'
  | 'picked_up'
  | 'at_workshop'
  | 'inspecting'
  | 'awaiting_approval'
  | 'approved'
  | 'repairing'
  | 'ready'
  | 'declined'
  | 'ready_for_return'
  | 'returning'
  | 'delivered'
  | 'closed'
  | 'cancelled';

/** Moments are kept as milliseconds, the way `Date.now()` gives them. */
export type Moment = number;

export interface Vehicle {
  id: string;
  /** Make and model, e.g. تويوتا كامري */
  model: string;
  year: string;
  color: string;
  /** Three letters then up to four digits, e.g. أ ب ج 1234 */
  plate: string;
}

export interface Person {
  id: string;
  name: string;
  phone: string;
}

export interface Customer extends Person {
  vehicles: Vehicle[];
}

export interface Place {
  address: string;
  lat: number;
  lng: number;
}

/** The answers to وش فيها سيارتك؟ */
export type IssueTag = 'زيت' | 'عطل' | 'صيانة دورية' | 'فحص دوري' | 'إطارات' | 'ما أدري';

export interface LineItem {
  label: string;
  amount: number;
}

export interface Inspection {
  summary: string;
  lineItems: LineItem[];
  transportFee: number;
  inspectionFee: number;
  total: number;
}

export interface Approval {
  decision: 'approved' | 'declined';
  at: Moment;
}

export type PhotoStage = 'pickup' | 'inspection' | 'delivery';

export interface Photo {
  stage: PhotoStage;
  /** Which side of the car, or which part of the inspection. */
  spot: string;
  at: Moment;
}

/** Who made a change: the person signed in at that moment. */
export interface Actor {
  role: Role;
  id: string;
}

export interface StatusEvent {
  status: OrderStatus;
  at: Moment;
  actor: Actor;
}

export interface Order {
  id: string;
  customerId: string;
  employeeId: string | null;
  vehicle: Vehicle;
  pickup: Place;
  returnPoint: Place;
  needsFlatbed: boolean;
  issueTags: IssueTag[];
  status: OrderStatus;
  /** Every status so far with its time and who set it, oldest first. The last one is `status`. */
  events: StatusEvent[];
  inspection?: Inspection;
  approval?: Approval;
  photos: Photo[];
  pickupCode: string;
  deliveryCode: string;
  transportFee: number;
  inspectionFee: number;
  /** What the customer agreed to pay for the repair. Zero until they approve, and after they decline. */
  repairTotal: number;
  createdAt: Moment;
  closedAt: Moment | null;
}
