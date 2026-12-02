export interface ServiceCategory {
  id: string;
  name: string;
  shortDescription: string;
  iconName: string;
  basePrice: number;
  estimatedDuration: string;
  tags: string[];
  popular: boolean;
  cooperativeSLA: string;
  guaranteeNote: string;
}

