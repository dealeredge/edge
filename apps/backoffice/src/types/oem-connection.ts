export interface OemConnection {
  id: string;
  oemId: string;
  oemName?: string; // For display in frontend
  dealershipId: string;
  username: string;
  password: string;
  metadata?: Array<{ key: string; value: string }>;
  createdAt: string;
  updatedAt: string;
}
