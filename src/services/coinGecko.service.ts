import axios from 'axios';
import { ITokenInsightReq } from '../libs';
const serverConfig = process.env;

const BASE_URL = serverConfig.COINGECKO_BASE;

export const fetchTokenData = async (id: string, params: ITokenInsightReq) => {
    const vsCurrency = params.vs_currency || 'usd';

    try {
    const { data: metadata } = await axios.get(`${BASE_URL}/coins/${id}`, {
      params: { localization: false, tickers: false, market_data: true, community_data: false, developer_data: false },
    });

    return {
      id: metadata.id,
      symbol: metadata.symbol,
      name: metadata.name,
      market_data: {
        current_price_usd: metadata.market_data.current_price[vsCurrency],
        market_cap_usd: metadata.market_data.market_cap[vsCurrency],
        total_volume_usd: metadata.market_data.total_volume[vsCurrency],
        price_change_percentage_24h: metadata.market_data.price_change_percentage_24h,
      },
    };
  } catch (error) {
    throw new Error(`Failed to fetch CoinGecko data for ${id}: ${(error as Error).message}`);
  }
}