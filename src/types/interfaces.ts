export interface Sala {
  id: string;
  index?: number;
  userOpenId: string;
  userCloseId: string | null;
  openDateTime: string;
  closeDateTime: string | null;
  createdAt: string;
  updatedAt: string;
  openValue: number;
  status: "open" | "closed";
}


export interface Stock {
  id: string;
  barcode: string;
  image?: string | null;
  name: string;
  category?: string | null;
  quantityAlert?: number | null;
  unit?: string | null;
  unitsPerBox: number;
  expirationDate?: string | null;
  quantity: number;
  purchasePrice: number;
  createdAt: string;
  updatedAt: string;
  prices: Price[];
}

export interface Price {
  id: string;
  stockId: string;
  stock: Stock;
  quantity: number;   // quantidade mínima
  price: number;      // preço de venda
  createdAt: string;  // DateTime → string
  updatedAt: string;
}

export interface CartSales {
  id?: string;
  CartSalesId: string;
  reportId?: string
  name: string;
  quantity: number;
  price: number;
  image?: string | null;
  category: string;
  stockId?: string | null;
  Stock?: Stock | null;
  salesId?: string | null;
  Sales?: Sales | null;
  priceId?: string | null;
  Price?: Price | null;
}

export interface CardSales {
  id?: string;
  CardSalesId: string;
  reportId?: string
  cardCode?: string;
  client?: string;
  title: string;
  product: string;
  quantity: number;
  checked?: number;
  exp?: string;
  price: number;
  cardId?: string | null;
  Card?: CartSales | null;
  salesId?: string | null;
  Sales?: Sales | null;
}

export interface Sales {
  id?: string;          // id interno
  SaleId: string;      // id externo/para relatório
  userId: string;
  client?: string | null;
  createdAt: string;
  updatedAt: string;
  reportId?: string | null;
  cart?: CartSales[];
  PayMethod?: PayMethod[];
  card?: CardSales[];
  report?: Report | null;
  total: number;

  cartIds: string[];  // apenas ids
  cardIds: string[];  // apenas ids
  payMethodIds: string[]; // apenas ids
}


export interface PayMethod {
  PayMethodId: string;
  method: string;
  value: number;
  createdAt: string;
  updatedAt: string;
  salesId?: string | null;
  Sales?: Sales | null;
}

// paymentMethods.ts
export const paymentMethods = [
  {
    name: "Cash",
    src: "Cash",
    description: "Payment with physical money",
    color: "#ffff",
    text: "#000",
    discount: 0.05,
  },
  {
    name: "TPA",
    src: "TPA",
    description: "Angola’s most popular payment card system",
    color: "#033797",
    text: "#ffffff",
    fee: 0.01,
  },
  {
    name: "Express",
    src: "Express",
    description: "Angola’s most popular payment card system",
    color: "#f58f1a",
    text: "#ffffff",
    fee: 0.01,
  },
];