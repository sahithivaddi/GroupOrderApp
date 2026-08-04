export interface MenuItem {
  id: string;
  name: string;
  price: number;
  emoji: string;
  description: string;
}

export const GROUP_MENU: MenuItem[] = [
  {
    id: 'm1',
    name: 'Margherita',
    price: 12.99,
    emoji: '🍕',
    description: 'Fresh tomato sauce, mozzarella, basil',
  },
  {
    id: 'm2',
    name: 'Classic Burger',
    price: 9.99,
    emoji: '🍔',
    description: 'Beef patty, lettuce, tomato, pickles',
  },
  {
    id: 'm3',
    name: 'Caesar Salad',
    price: 8.99,
    emoji: '🥗',
    description: 'Romaine, croutons, parmesan, dressing',
  },
];
