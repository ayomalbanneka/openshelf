import { Router } from 'express';
import { getTaxonomy } from '../services/taxonomy.service.js';

const router = Router();

// Levels, curricula, subject tree and languages. Changes rarely, so let
// browsers and the web app's server cache it for five minutes.
router.get('/', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'public, max-age=300');
    res.json(await getTaxonomy());
  } catch (err) {
    next(err);
  }
});

export default router;
