const router = require('express').Router();
const reservas = require('../controllers/reservaController');
const { authenticate } = require('../middleware/authMiddleware');

router.use(authenticate);
router.get('/', reservas.obtenerTodas);
router.get('/:id', reservas.obtenerPorId);
router.post('/', reservas.crear);
router.put('/:id', reservas.actualizar);
router.put('/confirmar/:id', reservas.confirmar);
router.put('/cancelar/:id', reservas.cancelar);
router.put('/finalizar/:id', reservas.finalizar);
// La baja es lógica para conservar pagos e historial.
router.delete('/:id', reservas.cancelar);

module.exports = router;
