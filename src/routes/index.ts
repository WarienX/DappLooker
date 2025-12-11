import express from 'express';
import { getHyperLiquidWalletDailyPnL, getTokenInsight } from '../controllers';

const router = express.Router();

router.post('/api/token/insight/:id', getTokenInsight);
router.get('/api/hyperliquid/pnl/:wallet', getHyperLiquidWalletDailyPnL);

export default router;