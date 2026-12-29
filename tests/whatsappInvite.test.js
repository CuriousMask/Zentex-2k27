import test from 'node:test'
import assert from 'node:assert/strict'
import {
  CAMPUS_CLASH_EVENT_ID,
  CAMPUS_CLASH_WHATSAPP_URL,
  shouldShowCampusClashWhatsAppInvite,
} from '../src/utils/campusClashInvite.js'

/** Mirrors the navigation state RegistrationPage sends after success. */
function successState(eventIds, status = 'pending') {
  return {
    registration: {
      registrationId: '11111111-2222-4333-8444-555555555555',
      status,
      eventIds,
    },
    eventIds,
  }
}

test('constants carry the exact WhatsApp invitation URL and event identifier', () => {
  assert.equal(
    CAMPUS_CLASH_WHATSAPP_URL,
    'https://chat.whatsapp.com/H6VcyWDqAKK4CK3uyx5Dh5?s=cl&p=a&iam=2',
  )
  assert.equal(CAMPUS_CLASH_EVENT_ID, 'CAMPUS CLASH')
})

test('pending Campus Clash registration shows the invitation', () => {
  assert.equal(
    shouldShowCampusClashWhatsAppInvite(successState(['CAMPUS CLASH'], 'pending')),
    true,
  )
})

test('verified Campus Clash registration also shows the invitation', () => {
  assert.equal(
    shouldShowCampusClashWhatsAppInvite(successState(['CAMPUS CLASH'], 'verified')),
    true,
  )
})

test('campus clash mixed with other selected events still shows the invitation', () => {
  assert.equal(
    shouldShowCampusClashWhatsAppInvite(
      successState(['MEMORY BLITZ', 'CAMPUS CLASH']),
    ),
    true,
  )
})

test('other events never show the invitation', () => {
  for (const id of [
    'IDEA2WEB',
    'CODECRAFT',
    'DIGITAL ESCAPE ROOM',
    'NEWSNOVA',
    'PIXEL BLOOM',
    'AD FUSION',
    'MEMORY BLITZ',
  ]) {
    assert.equal(shouldShowCampusClashWhatsAppInvite(successState([id])), false)
  }
  assert.equal(
    shouldShowCampusClashWhatsAppInvite(
      successState(['IDEA2WEB', 'CODECRAFT', 'PIXEL BLOOM']),
    ),
    false,
  )
})

test('slug-form event identifier is recognized (defensive normalization)', () => {
  assert.equal(
    shouldShowCampusClashWhatsAppInvite(successState(['campus-clash'])),
    true,
  )
})

test('event-object entries carrying id/slug/code are recognized defensively', () => {
  const state = {
    registration: {
      registrationId: '11111111-2222-4333-8444-555555555555',
      status: 'pending',
    },
    eventIds: [{ id: 'CAMPUS CLASH' }, { slug: 'memory-blitz' }],
  }
  assert.equal(shouldShowCampusClashWhatsAppInvite(state), true)
})

test('root-level eventIds alone (legacy sender shape) still shows the invitation', () => {
  const state = {
    registration: { registrationId: 'abc-123', status: 'pending' },
    eventIds: ['CAMPUS CLASH'],
  }
  assert.equal(shouldShowCampusClashWhatsAppInvite(state), true)
})

test('registration-embedded eventIds alone also shows the invitation', () => {
  const state = {
    registration: {
      registrationId: 'abc-123',
      status: 'pending',
      eventIds: ['CAMPUS CLASH'],
    },
  }
  assert.equal(shouldShowCampusClashWhatsAppInvite(state), true)
})

test('validation failure / duplicate rejection / no-submission states hide the invitation', () => {
  // These flows never navigate to the success page; simulate their absence of
  // a successful registration payload.
  assert.equal(shouldShowCampusClashWhatsAppInvite(undefined), false)
  assert.equal(shouldShowCampusClashWhatsAppInvite({}), false)
  assert.equal(
    shouldShowCampusClashWhatsAppInvite({ registration: { status: 'pending' } }),
    false,
  )
  // Even a stray eventIds array cannot show the button without a committed
  // registrationId — covers duplicate/validation error paths.
  assert.equal(
    shouldShowCampusClashWhatsAppInvite({ eventIds: ['CAMPUS CLASH'] }),
    false,
  )
})
