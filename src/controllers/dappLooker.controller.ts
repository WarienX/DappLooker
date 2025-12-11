import express from 'express';
import { IHyperliquidReq, ITokenInsightReq, ITokenInsightResp } from '../libs';
import { calculateWalletPnL, fetchTokenData, getAIInsight } from '../services';

export const getTokenInsight = async (req: express.Request, res: express.Response) => {
    const { id } = req.params;
    const body: ITokenInsightReq = req.body;

    try {
        const tokenData = await fetchTokenData(id, body);
        const insight = await getAIInsight(tokenData);

        const response: ITokenInsightResp = {
            source: 'coingecko',
            token: tokenData,
            insight,
            model: { provider: 'openai', model: 'gpt-4o-mini' },
        };

        res.json(response);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
}

export const getHyperLiquidWalletDailyPnL = async (req: express.Request, res: express.Response) => {
    const { wallet } = req.params;
    const query: IHyperliquidReq = req.query;

    try {
        const response = await calculateWalletPnL(wallet, query);
        res.json(response);
    } catch (error) {
        res.status(500).json({ error: (error as Error).message });
    }
}