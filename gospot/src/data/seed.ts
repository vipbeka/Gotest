import type { IconName } from '@/components/brand/icons';
import type {
  Customer,
  IssueTag,
  LineItem,
  Order,
  OrderStatus,
  Person,
  PhotoStage,
  Place,
  Vehicle,
} from '@/types';

export const vehicleColors = ['أبيض', 'أسود', 'فضي', 'رمادي', 'أحمر', 'أزرق'] as const;

/** Each answer to وش فيها سيارتك؟ has its own icon in the brand kit. */
export const issues = [
  { label: 'زيت', icon: 'oil' },
  { label: 'عطل', icon: 'fault' },
  { label: 'صيانة دورية', icon: 'maintenance' },
  { label: 'فحص دوري', icon: 'inspection' },
  { label: 'إطارات', icon: 'tyre' },
  { label: 'ما أدري', icon: 'not-sure' },
] as const satisfies readonly { label: IssueTag; icon: IconName }[];

/** In riyals. The customer sees these before asking for a pickup. */
export const fees = { transport: 50, flatbed: 150, inspection: 30 } as const;

/**
 * What the workshop finds most. Picking one fills in its price and the sentence the customer reads. `on`
 * is where it sits on the car, in the units of the kit's drawing, for its photo.
 */
export const commonRepairs = [
  { label: 'فحمات', amount: 180, on: [19, -19], finding: 'الفحمات الأمامية منتهية. لازم تتغير، والفرامل الخلفية سليمة.' },
  { label: 'زيت وفلتر', amount: 210, on: [0, -31], finding: 'الزيت محروق. لازم يتغير هو والفلتر.' },
  { label: 'بطارية', amount: 350, on: [10, -31], finding: 'البطارية ضعيفة. ما تمسك الشحن، ولازم تتبدل.' },
  { label: 'إطار', amount: 280, on: [-19, 25], finding: 'فيه إطار منتهي. لازم يتبدل، والباقي سليم.' },
  { label: 'فلتر هواء', amount: 90, on: [-10, -31], finding: 'فلتر الهواء مسدود. لازم يتغير.' },
  { label: 'مكيف', amount: 150, on: [0, -12], finding: 'المكيف ناقص فريون. يحتاج تعبئة.' },
] as const;

/** Where to stand for each photo, walking round the car from the front. Six, as in the brand kit. */
export const carSpots = [
  'المقدمة',
  'اليمين من قدام',
  'اليمين من ورا',
  'الخلف',
  'اليسار من ورا',
  'اليسار من قدام',
] as const;

export const workshop: Place = {
  address: 'ورشة الصناعية، الرياض',
  lat: 24.647,
  lng: 46.743,
};

/** The streets the demo map knows. The pin starts at the first one. */
export const places = [
  { address: 'شارع الأمير سلطان، العليا، الرياض', lat: 24.697, lng: 46.678 },
  { address: 'شارع التحلية، السليمانية، الرياض', lat: 24.7, lng: 46.7 },
  { address: 'شارع التخصصي، المحمدية، الرياض', lat: 24.736, lng: 46.652 },
  { address: 'طريق الملك فهد، الصحافة، الرياض', lat: 24.8, lng: 46.64 },
  { address: 'طريق أنس بن مالك، الملقا، الرياض', lat: 24.81, lng: 46.609 },
  { address: 'طريق عثمان بن عفان، النرجس، الرياض', lat: 24.835, lng: 46.68 },
  { address: 'طريق الملك عبدالله، الواحة، الرياض', lat: 24.745, lng: 46.715 },
  { address: 'شارع خالد بن الوليد، قرطبة، الرياض', lat: 24.812, lng: 46.75 },
  { address: 'طريق خريص، النسيم الغربي، الرياض', lat: 24.727, lng: 46.825 },
  { address: 'شارع الستين، الملز، الرياض', lat: 24.664, lng: 46.734 },
  { address: 'شارع السويدي العام، السويدي، الرياض', lat: 24.592, lng: 46.661 },
] as const satisfies readonly Place[];

const [olaya, , takhassusi, sahafa, malqa] = places;

/**
 * The first one is whoever signs in, and starts free. The other two each hold the one open order the
 * rules allow, so without the first nobody could accept a new request during a demo.
 */
export const employees: readonly Person[] = [
  { id: 'e1', name: 'ماجد الحربي', phone: '0500112233' },
  { id: 'e2', name: 'خالد الشهري', phone: '0533445566' },
  { id: 'e3', name: 'تركي الغامدي', phone: '0544556677' },
];

const camry: Vehicle = { id: 'v1', model: 'تويوتا كامري', year: '2022', color: 'أبيض', plate: 'أ ب ج 1234' };
const patrol: Vehicle = { id: 'v2', model: 'نيسان باترول', year: '2019', color: 'أسود', plate: 'د ر س 7391' };
const tucson: Vehicle = { id: 'v3', model: 'هيونداي توسان', year: '2023', color: 'رمادي', plate: 'ح ك م 5046' };
const taurus: Vehicle = { id: 'v4', model: 'فورد تورس', year: '2018', color: 'أسود', plate: 'ن ل ع 2280' };
const mazda: Vehicle = { id: 'v5', model: 'مازدا 6', year: '2020', color: 'أحمر', plate: 'ص ق د 6184' };

/** The first one is whoever signs in with a new number, and lends their details to any empty field. */
export const customers: readonly Customer[] = [
  { id: 'c1', name: 'سعود العتيبي', phone: '0512345678', vehicles: [camry, patrol] },
  { id: 'c2', name: 'نورة القحطاني', phone: '0551234567', vehicles: [tucson, taurus] },
  { id: 'c3', name: 'فهد الدوسري', phone: '0567891234', vehicles: [mazda] },
];

const MINUTE = 60_000;
const DAY = 24 * 60;

interface Sketch {
  id: string;
  customerId: string;
  employeeId?: string;
  vehicle: Vehicle;
  place: Place;
  issueTags: IssueTag[];
  needsFlatbed?: boolean;
  codes: [pickup: string, delivery: string];
  /** Minutes since the customer asked. */
  age: number;
  /** What happened after that, in minutes from the request. */
  steps?: [OrderStatus, number][];
  found?: { summary: string; lineItems: LineItem[]; photos?: string[] };
}

/** Works out everything that follows from the steps, so a sample order can never contradict itself. */
function draw(sketch: Sketch, now: number): Order {
  const { id, customerId, employeeId = null, vehicle, place, issueTags, needsFlatbed = false } = sketch;
  const createdAt = now - sketch.age * MINUTE;
  const steps: [OrderStatus, number][] = [['requested', 0], ...(sketch.steps ?? [])];
  const at = (status: OrderStatus) => {
    const step = steps.find(([name]) => name === status);
    return step && createdAt + step[1] * MINUTE;
  };
  const byCustomer: OrderStatus[] = ['requested', 'approved', 'declined', 'cancelled'];
  const around = (stage: PhotoStage, before?: number) =>
    before ? carSpots.map((spot, i) => ({ stage, spot, at: before - (carSpots.length - i) * 20_000 })) : [];

  const transportFee = needsFlatbed ? fees.flatbed : fees.transport;
  const inspectionFee = fees.inspection;
  const { photos: foundPhotos = [], ...found } = sketch.found ?? { summary: '', lineItems: [] };
  const repair = found.lineItems.reduce((sum, item) => sum + item.amount, 0);
  const approvedAt = at('approved');
  const declinedAt = at('declined');

  return {
    id,
    customerId,
    employeeId,
    vehicle,
    pickup: place,
    returnPoint: place,
    needsFlatbed,
    issueTags,
    status: steps[steps.length - 1]![0],
    events: steps.map(([status, minutes]) => ({
      status,
      at: createdAt + minutes * MINUTE,
      actor: byCustomer.includes(status)
        ? { role: 'customer', id: customerId }
        : { role: 'employee', id: employeeId! },
    })),
    ...(sketch.found && {
      inspection: { ...found, transportFee, inspectionFee, total: repair + transportFee + inspectionFee },
    }),
    ...(approvedAt && { approval: { decision: 'approved', at: approvedAt } }),
    ...(declinedAt && { approval: { decision: 'declined', at: declinedAt } }),
    photos: [
      ...around('pickup', at('picked_up')),
      ...foundPhotos.map((spot) => ({ stage: 'inspection' as const, spot, at: at('awaiting_approval')! - MINUTE })),
      ...around('delivery', at('delivered')),
    ],
    pickupCode: sketch.codes[0],
    deliveryCode: sketch.codes[1],
    transportFee,
    inspectionFee,
    repairTotal: approvedAt ? repair : 0,
    createdAt,
    closedAt: at('closed') ?? null,
  };
}

const sketches: Sketch[] = [
  {
    id: '1045',
    customerId: 'c2',
    vehicle: taurus,
    place: takhassusi,
    issueTags: ['عطل'],
    needsFlatbed: true,
    codes: ['3907', '6152'],
    age: 6,
  },
  {
    id: '1044',
    customerId: 'c2',
    employeeId: 'e2',
    vehicle: tucson,
    place: malqa,
    issueTags: ['صيانة دورية', 'زيت'],
    codes: ['5281', '4826'],
    age: 9,
    steps: [
      ['assigned', 2],
      ['en_route_pickup', 8],
    ],
  },
  {
    id: '1042',
    customerId: 'c3',
    employeeId: 'e3',
    vehicle: mazda,
    place: sahafa,
    issueTags: ['عطل'],
    codes: ['7340', '1968'],
    age: 190,
    steps: [
      ['assigned', 4],
      ['en_route_pickup', 10],
      ['picked_up', 48],
      ['at_workshop', 85],
      ['inspecting', 130],
      ['awaiting_approval', 178],
    ],
    found: {
      summary: 'الفحمات الأمامية منتهية. لازم تتغير، والفرامل الخلفية سليمة.',
      lineItems: [{ label: 'القطعة والتركيب', amount: 180 }],
      photos: ['فحمات'],
    },
  },
  {
    id: '1031',
    customerId: 'c1',
    employeeId: 'e2',
    vehicle: patrol,
    place: olaya,
    issueTags: ['زيت', 'صيانة دورية'],
    codes: ['2094', '8815'],
    age: 23 * DAY,
    steps: [
      ['assigned', 5],
      ['en_route_pickup', 8],
      ['picked_up', 30],
      ['at_workshop', 52],
      ['inspecting', 60],
      ['awaiting_approval', 95],
      ['approved', 101],
      ['repairing', 110],
      ['ready', 205],
      ['returning', 215],
      ['delivered', 240],
      ['closed', 241],
    ],
    found: {
      summary: 'الزيت محروق وفلتر الهواء مسدود. الباقي سليم.',
      lineItems: [
        { label: 'زيت وفلتر زيت', amount: 210 },
        { label: 'فلتر هواء', amount: 90 },
      ],
    },
  },
  {
    id: '1018',
    customerId: 'c1',
    employeeId: 'e3',
    vehicle: patrol,
    place: olaya,
    issueTags: ['ما أدري'],
    codes: ['6673', '3150'],
    age: 61 * DAY,
    steps: [
      ['assigned', 4],
      ['en_route_pickup', 9],
      ['picked_up', 33],
      ['at_workshop', 55],
      ['inspecting', 70],
      ['awaiting_approval', 120],
      ['declined', 134],
      ['ready_for_return', 140],
      ['returning', 145],
      ['delivered', 170],
      ['closed', 171],
    ],
    found: {
      summary: 'المكيف يحتاج كمبروسر جديد.',
      lineItems: [{ label: 'كمبروسر المكيف والتركيب', amount: 1450 }],
    },
  },
];

/** The demo as it stands right now. Built on each call, so ages and ETAs are always current. */
export function freshDemo(now = Date.now()): { customers: Customer[]; orders: Order[] } {
  return { customers: [...customers], orders: sketches.map((sketch) => draw(sketch, now)) };
}
