import pool from '../config/db.js';
import { sendApplicationNotification } from '../services/emailService.js';

const UPSERT_USER_QUERY = `
  INSERT INTO users (first_name, last_name, email, phone_number)
  VALUES ($1, $2, $3, $4)
  ON CONFLICT (email)
  DO UPDATE SET
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    phone_number = COALESCE(EXCLUDED.phone_number, users.phone_number)
  RETURNING id;
`;

const INSERT_APPLICATION_QUERY = `
  INSERT INTO applications (user_id, year_group, eligibility_background, notes)
  VALUES ($1, $2, $3, $4);
`;

export async function submitApplication(req, res) {

  const website = req.body?.website

  if (website !== undefined && website !== null && website !== '') {
      console.log("Bot Detected")
      return res.status(201).json({
          message: "Application submitted successfully"
      })
  }

  const application = parseApplication(req.body);

  const validationError = validateApplication(application);
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const {
    firstName,
    lastName,
    email,
    phoneNumber,
    yearGroup,
    eligibilityBackground,
    notes,
  } = application;

  let client;
  let shouldDestroy = false;

  try {

    client = await pool.connect()
    await client.query('BEGIN')

    const userResult = await client.query(UPSERT_USER_QUERY, [
      firstName,
      lastName,
      email,
      phoneNumber || null,
    ]);
    const userId = userResult.rows[0].id;

    await client.query(INSERT_APPLICATION_QUERY, [
      userId,
      yearGroup,
      eligibilityBackground,
      notes || null,
    ]);

    await client.query('COMMIT')

  } catch (err) {
    if (client) {
      try {
        await client.query('ROLLBACK') 
      } catch(rollbackErr) {
        shouldDestroy = true
        console.error(rollbackErr)
      }
    }
    console.error('Error submitting application:', err);
    return res.status(500).json({ error: 'Failed to submit application' });
  }
  finally {
    if (client) {client.release(shouldDestroy)}
  }
  
  try {
    await sendApplicationNotification(application);
  } catch (emailErr) {
    console.error("Failed to send email notification: " , emailErr.message)
  }

  return res.status(201).json({ message: 'Application submitted successfully' });
}

function parseApplication(body) {
  const data = body && typeof body === 'object' ? body : {};

  return {
    firstName: cleanString(data.firstName),
    lastName: cleanString(data.lastName),
    email: cleanString(data.email).toLowerCase(),
    phoneNumber: cleanString(data.phoneNumber),
    yearGroup: cleanString(data.yearGroup),
    eligibilityBackground: cleanString(data.eligibilityBackground),
    notes: cleanString(data.notes),
  };
}

function validateApplication(app) {
  if (
    !app.firstName ||
    !app.lastName ||
    !app.email ||
    !app.yearGroup ||
    !app.eligibilityBackground
  ) {
    return 'All required fields must be filled';
  }

  if (
    app.firstName.length > 80 ||
    app.lastName.length > 80 ||
    app.email.length > 255 ||
    app.phoneNumber.length > 30 ||
    app.yearGroup.length > 50
  ) {
    return 'One or more fields exceeds the character limit';
  }

  if (!app.email.includes('@') || !app.email.includes('.')) {
    return 'Please provide a valid email address';
  }

  return null;
}

function cleanString(value) {
  return typeof value === 'string' ? value.trim() : '';
}