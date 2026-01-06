export interface ClaimsStatsItem {
  name: string;
  count: number;
  amount: number;
  growthPercentage: number;
}

export interface ClaimsStats {
  total: ClaimsStatsItem;
  approved: ClaimsStatsItem;
  rejected: ClaimsStatsItem;
  pending: ClaimsStatsItem;
}
