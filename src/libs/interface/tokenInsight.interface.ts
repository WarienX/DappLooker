export interface ITokenInsightReq {
  vs_currency?: string;
  history_days?: number;
}

export interface ITokenInsight {
    reasoning: string;
    sentiment: 'Positive' | 'Neutral' | 'Negative';
  }

export interface ITokenInsightResp {
  source: string;
  token: {
    id: string;
    symbol: string;
    name: string;
    market_data: {
      current_price_usd: number;
      market_cap_usd: number;
      total_volume_usd: number;
      price_change_percentage_24h: number;
    };
  };
  insight: ITokenInsight;
  model: {
    provider: string;
    model: string;
  };
}