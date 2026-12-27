import {
  createRegistration,
  getRegistrationById,
  listEvents,
} from '../services/registration.service.js'

/** GET /api/zentex-2k27/events — authoritative event catalog from the database. */
export async function listEventsController(_req, res, next) {
  try {
    const events = await listEvents()
    res.status(200).json({ status: 'ok', count: events.length, events })
  } catch (error) {
    next(error)
  }
}

/** POST /api/zentex-2k27/register — validated, atomic registration submission. */
export async function registerController(req, res, next) {
  try {
    const result = await createRegistration(req.body)
    res.status(201).json({
      registrationId: result.registrationId,
      status: result.status,
    })
  } catch (error) {
    next(error)
  }
}

/** GET /api/zentex-2k27/registrations/:id — status lookup without PII. */
export async function registrationStatusController(req, res, next) {
  try {
    const registration = await getRegistrationById(req.params.id)
    res.status(200).json(registration)
  } catch (error) {
    next(error)
  }
}
