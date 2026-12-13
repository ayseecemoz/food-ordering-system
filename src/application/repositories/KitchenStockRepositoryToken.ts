
import { InjectionToken } from "@angular/core";
import { KitchenStockRepository } from "./KitchenStockRepository";

export const KITCHEN_STOCK_REPOSITORY =
  new InjectionToken<KitchenStockRepository>("KitchenStockRepository");
