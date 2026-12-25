import { beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import { app, resetCoffees } from '../app.js'

describe('Coffee Shop API', () => {
  beforeEach(() => resetCoffees())

  it('GET /coffees returns the menu', async () => {
    const response = await request(app).get('/coffees')

    expect(response.status).toBe(200)
    expect(response.body).toHaveLength(5)
  })

  it('GET /coffees/:id returns a coffee', async () => {
    const response = await request(app).get('/coffees/2')

    expect(response.status).toBe(200)
    expect(response.body.name).toBe('Latte')
  })

  it('GET /api/coffees/:id returns a coffee', async () => {
    const response = await request(app).get('/api/coffees/1')

    expect(response.status).toBe(200)
    expect(response.body.name).toBe('Espresso')
  })

  it('GET /coffees/:id returns 404 when the coffee does not exist', async () => {
    const response = await request(app).get('/coffees/999')

    expect(response.status).toBe(404)
    expect(response.body.message).toContain('999')
  })

  it('PATCH /api/coffees/:id updates availability', async () => {
    const response = await request(app)
      .patch('/api/coffees/1')
      .send({ available: false })

    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({ id: 1, available: false })
  })

  it('PATCH /api/coffees/:id rejects invalid availability', async () => {
    const response = await request(app)
      .patch('/api/coffees/1')
      .send({ available: 'false' })

    expect(response.status).toBe(400)
  })

  it('POST /coffees creates a coffee and returns 201', async () => {
    const response = await request(app)
      .post('/coffees')
      .send({ name: 'Matcha', price: 75, type: 'frappe', available: true })

    expect(response.status).toBe(201)
    expect(response.body).toMatchObject({
      id: 6,
      name: 'Matcha',
      price: 75,
      type: 'frappe',
      available: true,
    })
  })

  it('POST /coffees rejects invalid data', async () => {
    const response = await request(app)
      .post('/coffees')
      .send({ name: '', price: -1, type: 'unknown', available: 'yes' })

    expect(response.status).toBe(400)
  })
})
