import axios from 'axios';
import { ICandle, IDailyPnL, IFill, IFunding, IHyperliquidPnLResp, IHyperliquidReq } from '../libs';
const serverConfig = process.env;
const HYPERLIQUID_BASE = serverConfig.HYPERLIQUID_BASE;

export const postHyperliquid = async (body: any) => {
  try {
    const { data } = await axios.post(`${HYPERLIQUID_BASE}`, body, { headers: { 'Content-Type': 'application/json' } });
    return data;
  } catch (error) {
    throw new Error(`Hyperliquid API error: ${(error as Error).message}`);
  }
}

export const dateToMs = (date: string): number => {
  return Date.parse(date);
}

export const getDatesInRange = (start: string, end: string): string[] => {
  const dates: string[] = [];
  let current = new Date(start);
  const endDate = new Date(end);
  while (current <= endDate) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

export const calculateWalletPnL = async (wallet: string, params: IHyperliquidReq): Promise<IHyperliquidPnLResp> => {

    if (!params.start || !params.end) {
        throw new Error('start and end dates required');
    }

    const startMs = dateToMs(params.start + 'T00:00:00Z');
    const endMs = dateToMs(params.end + 'T23:59:59Z'); // End of day

    if (isNaN(startMs) || isNaN(endMs)) throw new Error('Invalid date format');

    const fills: IFill[] = await postHyperliquid({
        type: 'userFillsByTime',
        user: wallet,
        startTime: startMs,
        endTime: endMs,
    });

    const fundings: IFunding[] = await postHyperliquid({
        type: 'userFunding',
        user: wallet,
        startTime: startMs,
        endTime: endMs,
    });

    const coins = new Set([...fills.map(f => f.coin), ...fundings.map(f => f.coin)]);

    const coinCloses: { [coin: string]: { [date: string]: number } } = {};
    for (const coin of coins) {
        const candles: ICandle[] = await postHyperliquid({
        type: 'candleSnapshot',
        req: { coin, interval: '1d', startTime: startMs - 86400000, endTime: endMs }, // -1 day for prev close
        });
        coinCloses[coin] = {};
        candles.forEach(c => {
        const date = new Date(c.t).toISOString().split('T')[0];
        coinCloses[coin][date] = c.c;
        });
    }

    const dates = getDatesInRange(params.start, params.end);
    const daily: IDailyPnL[] = [];
    let prevEquity = 0;
    let positions: { [coin: string]: { size: number; entryPx: number } } = {};

    let totalRealized = 0, totalUnrealized = 0, totalFees = 0, totalFunding = 0;

    for (const date of dates) {
        const dayStartMs = dateToMs(date + 'T00:00:00Z');
        const dayEndMs = dateToMs(date + 'T23:59:59Z');

        const dayFills = fills.filter(f => f.time >= dayStartMs && f.time <= dayEndMs);
        const dayFundings = fundings.filter(f => f.time >= dayStartMs && f.time <= dayEndMs);

        const realized = dayFills.reduce((sum, f) => sum + (f.closedPnl || 0), 0);

        const fees = dayFills.reduce((sum, f) => sum + (f.fee || 0), 0);

        const funding = dayFundings.reduce((sum, f) => sum + f.usdc, 0);

        for (const fill of dayFills) {
        const pos = positions[fill.coin] || { size: 0, entryPx: 0 };
        const sizeDelta = fill.side === 'B' ? fill.sz : -fill.sz;
        if (Math.abs(pos.size + sizeDelta) < Math.abs(pos.size)) {
        } else {
            pos.entryPx = (pos.entryPx * pos.size + fill.px * Math.abs(sizeDelta)) / (pos.size + Math.abs(sizeDelta));
        }
        pos.size += sizeDelta;
        if (pos.size === 0) delete positions[fill.coin];
        else positions[fill.coin] = pos;
        }

        let unrealized = 0;
        const prevDate = new Date(new Date(date).setDate(new Date(date).getDate() - 1)).toISOString().split('T')[0];
        for (const [coin, pos] of Object.entries(positions)) {
        const closeToday = coinCloses[coin][date] || 0;
        const closePrev = coinCloses[coin][prevDate] || pos.entryPx;
        const sign = pos.size > 0 ? 1 : -1;
        unrealized += (closeToday - closePrev) * Math.abs(pos.size) * sign;
        }

        const net = realized + unrealized - fees + funding;
        const equity = prevEquity + net;
        prevEquity = equity;

        daily.push({
        date,
        realized_pnl_usd: realized,
        unrealized_pnl_usd: unrealized,
        fees_usd: fees,
        funding_usd: funding,
        net_pnl_usd: net,
        equity_usd: equity,
        });

        totalRealized += realized;
        totalUnrealized += unrealized;
        totalFees += fees;
        totalFunding += funding;
    }

    return {
        wallet,
        start: params.start,
        end: params.end,
        daily,
        summary: {
        total_realized_usd: totalRealized,
        total_unrealized_usd: totalUnrealized,
        total_fees_usd: totalFees,
        total_funding_usd: totalFunding,
        net_pnl_usd: totalRealized + totalUnrealized - totalFees + totalFunding,
        },
        diagnostics: {
        data_source: 'hyperliquid_api',
        last_api_call: new Date().toISOString(),
        notes: 'PnL calculated using daily close prices',
        },
    };
}