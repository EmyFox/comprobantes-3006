// Pruebas de las reglas de captura (sin navegador).
// Ejecutar con: npm test

import test from 'node:test'
import assert from 'node:assert/strict'
import { voucherSchema } from '../src/lib/validation.js'
import { KNOWN_EXAMS, REQUIRED_FIELDS } from '../src/lib/known.js'

const base = {
  name: 'ALUMNA DEMO',
  matricula: '263000000001',
  etapa: '2609B',
  oficina: '3006',
  exams: [{ number: '4', name: 'SER SOCIAL Y SOCIEDAD' }],
}

test('acepta una solicitud completa y válida', () => {
  const result = voucherSchema.safeParse(base)
  assert.equal(result.success, true)
})

test('rechaza matrículas fuera de 8 a 16 dígitos', () => {
  assert.equal(voucherSchema.safeParse({ ...base, matricula: '1234567' }).success, false)
  assert.equal(voucherSchema.safeParse({ ...base, matricula: '1'.repeat(17) }).success, false)
  assert.equal(voucherSchema.safeParse({ ...base, matricula: '2630A0000001' }).success, false)
  assert.equal(voucherSchema.safeParse({ ...base, matricula: '12345678' }).success, true)
  assert.equal(voucherSchema.safeParse({ ...base, matricula: '1'.repeat(16) }).success, true)
})

test('rechaza una oficina que no sea de 3 a 6 dígitos', () => {
  assert.equal(voucherSchema.safeParse({ ...base, oficina: '30' }).success, false)
  assert.equal(voucherSchema.safeParse({ ...base, oficina: 'Oficina 3006' }).success, false)
  assert.equal(voucherSchema.safeParse({ ...base, oficina: '3006' }).success, true)
})

test('exige al menos una materia y un nombre razonable', () => {
  assert.equal(voucherSchema.safeParse({ ...base, exams: [] }).success, false)
  assert.equal(voucherSchema.safeParse({ ...base, name: 'Ana' }).success, false)
  assert.equal(voucherSchema.safeParse({ ...base, etapa: '' }).success, false)
})

test('rechaza materias sin número, sin nombre o con nombre demasiado corto', () => {
  assert.equal(voucherSchema.safeParse({ ...base, exams: [{ number: '4', name: 'AB' }] }).success, false)
  assert.equal(voucherSchema.safeParse({ ...base, exams: [{ number: '', name: 'MATERIA LIBRE' }] }).success, false)
  assert.equal(voucherSchema.safeParse({ ...base, exams: [{ number: '7' }] }).success, false)
  assert.equal(voucherSchema.safeParse({ ...base, exams: [{ number: '7', name: 'TEXTOS Y VISIONES DEL MUNDO' }] }).success, true)
})

test('el catálogo de materias tiene los 22 módulos y los campos obligatorios están declarados', () => {
  const keys = Object.keys(KNOWN_EXAMS)
  assert.equal(keys.length, 22)
  assert.equal(KNOWN_EXAMS['1'], 'DE LA INFORMACIÓN AL CONOCIMIENTO')
  assert.equal(KNOWN_EXAMS['22'], 'INFORMÁTICA')
  assert.deepEqual(REQUIRED_FIELDS, ['name', 'matricula', 'etapa', 'oficina'])
})
