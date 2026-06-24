export class UsageResponseDto {
  id: string;
  startDate: Date;
  endDate: Date | null;
  reason: string;
  driver: { id: string; name: string };
  vehicle: { id: string; plate: string; color: string; brand: string };
}
