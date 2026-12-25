import express, { type Request, type Response } from 'express'

export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  available: boolean
}

type NewCoffee = Omit<Coffee, 'id'>

const initialCoffees: Coffee[] = [
  { id: 1, name: 'Espresso', price: 50, type: 'hot', available: true },
  { id: 2, name: 'Latte', price: 70, type: 'iced', available: true },
  { id: 3, name: 'Mocha', price: 70, type: 'frappe', available: false },
  { id: 4, name: 'Americano', price: 55, type: 'iced', available: true },
  { id: 5, name: 'Cappuccino', price: 60, type: 'hot', available: true },
]

let coffees: Coffee[] = structuredClone(initialCoffees)

export function resetCoffees(): void {
  coffees = structuredClone(initialCoffees)
}

export const app = express()
app.use(express.json())

app.get(['/coffees', '/api/coffees'], (_req: Request, res: Response) => {
  res.status(200).json(coffees)
})

app.get(['/coffees/:id', '/api/coffees/:id'], (req: Request<{ id: string }>, res: Response) => {
  const id = Number(req.params.id)
  const coffee = coffees.find((item) => item.id === id)

  if (!Number.isInteger(id) || !coffee) {
    return res.status(404).json({ message: `ไม่พบกาแฟ id ${req.params.id}` })
  }

  return res.status(200).json(coffee)
})

app.patch(['/coffees/:id', '/api/coffees/:id'], (req: Request<{ id: string }>, res: Response) => {
  const id = Number(req.params.id)
  const coffee = coffees.find((item) => item.id === id)

  if (!Number.isInteger(id) || !coffee) {
    return res.status(404).json({ message: `ไม่พบกาแฟ id ${req.params.id}` })
  }

  const body: unknown = req.body
  if (typeof body !== 'object' || body === null || !('available' in body) ||
      typeof body.available !== 'boolean') {
    return res.status(400).json({ message: 'ต้องส่ง available เป็น true หรือ false' })
  }

  coffee.available = body.available
  return res.status(200).json(coffee)
})

app.post(['/coffees', '/api/coffees'], (req: Request, res: Response) => {
  const body: unknown = req.body
  if (typeof body !== 'object' || body === null) {
    return res.status(400).json({ message: 'ข้อมูลกาแฟไม่ถูกต้อง' })
  }

  const candidate = body as Record<string, unknown>
  const validType = ['hot', 'iced', 'frappe'].includes(String(candidate.type))
  if (
    typeof candidate.name !== 'string' || candidate.name.trim() === '' ||
    typeof candidate.price !== 'number' || !Number.isFinite(candidate.price) || candidate.price < 0 ||
    !validType || typeof candidate.available !== 'boolean'
  ) {
    return res.status(400).json({ message: 'ต้องส่ง name, price, type และ available ให้ถูกต้อง' })
  }

  const coffee: Coffee = {
    id: Math.max(0, ...coffees.map((item) => item.id)) + 1,
    name: candidate.name.trim(),
    price: candidate.price,
    type: candidate.type as CoffeeType,
    available: candidate.available,
  }

  coffees.push(coffee)
  return res.status(201).json(coffee)
})
