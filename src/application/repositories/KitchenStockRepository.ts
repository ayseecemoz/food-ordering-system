import type { KitchenStock } from '../../domain/stock/KitchenStock';

import type { Repository } from './Repository';

/** Stocks are identified by the code of their ingredient (e.g. "I001"). */
export type KitchenStockRepository = Repository<KitchenStock, string>;
