import { createContext, useContext, useReducer, useMemo } from 'react'

const CartContext = createContext(null)

const INIT = {
  items:       [],        // [{ id, name, price, qty, note }]
  orderType:   'dine-in',
  tableNumber: '',
  discount:    null,      // { type:'fixed'|'percent', amount, reason }
  orderId:     null,
  orderNumber: null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const ex = state.items.find(i => i.id === action.item.id)
      if (ex) {
        return { ...state, items: state.items.map(i => i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i) }
      }
      return { ...state, items: [...state.items, { ...action.item, qty: 1, note: '' }] }
    }
    case 'REMOVE':
      return { ...state, items: state.items.filter(i => i.id !== action.id) }
    case 'INC':
      return { ...state, items: state.items.map(i => i.id === action.id ? { ...i, qty: i.qty + 1 } : i) }
    case 'DEC': {
      const item = state.items.find(i => i.id === action.id)
      if (!item) return state
      if (item.qty <= 1) return { ...state, items: state.items.filter(i => i.id !== action.id) }
      return { ...state, items: state.items.map(i => i.id === action.id ? { ...i, qty: i.qty - 1 } : i) }
    }
    case 'SET_NOTE':
      return { ...state, items: state.items.map(i => i.id === action.id ? { ...i, note: action.note } : i) }
    case 'SET_TYPE':
      return { ...state, orderType: action.orderType, tableNumber: action.orderType === 'takeaway' ? '' : state.tableNumber }
    case 'SET_TABLE':
      return { ...state, tableNumber: action.tableNumber }
    case 'SET_DISCOUNT':
      return { ...state, discount: action.discount }
    case 'CLEAR_DISCOUNT':
      return { ...state, discount: null }
    case 'SET_ORDER':
      return { ...state, orderId: action.orderId, orderNumber: action.orderNumber }
    case 'CLEAR':
      return { ...INIT }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INIT)

  const totals = useMemo(() => {
    const subtotal = state.items.reduce((s, i) => s + i.price * i.qty, 0)
    let discountAmount = 0
    if (state.discount) {
      discountAmount = state.discount.type === 'fixed'
        ? state.discount.amount
        : Math.round(subtotal * state.discount.amount / 100)
    }
    const taxable   = subtotal - discountAmount
    const tax       = Math.round(taxable * 0.11)   // default 11%; ideally from settings
    const total     = taxable + tax
    return { subtotal, discountAmount, tax, total }
  }, [state.items, state.discount])

  return (
    <CartContext.Provider value={{ ...state, ...totals, dispatch }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside CartProvider')
  return ctx
}
