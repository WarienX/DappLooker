export interface IHyperliquidReq {
  start?: string;
  end?: string;
}

export interface IDailyPnL {
  date: string;
  realized_pnl_usd: number;
  unrealized_pnl_usd: number;
  fees_usd: number;
  funding_usd: number;
  net_pnl_usd: number;
  equity_usd: number;
}

export interface IHyperliquidPnLResp {
  wallet: string;
  start: string;
  end: string;
  daily: IDailyPnL[];
  summary: {
    total_realized_usd: number;
    total_unrealized_usd: number;
    total_fees_usd: number;
    total_funding_usd: number;
    net_pnl_usd: number;
  };
  diagnostics: {
    data_source: string;
    last_api_call: string;
    notes: string;
  };
}

export interface IFill {
  coin: string;
  px: number;
  sz: number;
  side: 'B' | 'A'; // Buy/Ask
  time: number;
  fee: number;
  closedPnl: number;
}

export interface IFunding {
  time: number;
  coin: string;
  usdc: number; // Funding amount
}

export interface ICandle {
  t: number; // time ms
  c: number; // close
}