export interface OrderType {
  table: number;
  name: string;
}

export interface OrderListType {
  draft?: boolean;
}

export interface OrderAddItemType {
  order_id: string;
  product_id: string;
  amount: number;
}

export interface OrderRemoveItemType {
  order_id: string;
  item_id: string;
}
