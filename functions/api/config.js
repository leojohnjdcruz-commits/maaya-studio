// GET /api/config -> tells the front end which paid features are switched on.
import { json } from '../../lib/util.js';
export const onRequestGet = ({ env }) =>
  json({ video: Boolean(env.FAL_KEY), proImage: Boolean(env.FAL_KEY) });
